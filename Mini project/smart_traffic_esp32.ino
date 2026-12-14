/* Smart Traffic Light + Emergency Priority – ESP32 (Arduino core 2.x/3.x)
 * Outputs : 3x 74HC595 daisy chain (24 lamps) -> DATA 23, CLOCK 18, LATCH 5
 * Inputs  : 2x MCP23017 on I2C (SDA 21, SCL 22) addr 0x20/0x21 : 24 IR lane sensors + 4 ped buttons
 * Emergency: RF receiver or bench push-button on GPIO 27 (interrupt). Buzzer GPIO 26.
 * Install library: Adafruit MCP23017.  Non-blocking millis() FSM + task watchdog + conflict monitor. */
#include <Wire.h>
#include <Adafruit_MCP23X17.h>
#include <esp_task_wdt.h>
#define DATA 23
#define CLK 18
#define LATCH 5
#define EMG_PIN 27
#define BUZZ 26
// ---- timings (ms) ----
const uint32_t MIN_G=8000,MAX_G=30000,EXT=5000,YEL=3000,ALLRED=2000,WALK=7000,FLASH=8000,HEAVY_MS=3000;
const bool TWO_PHASE=true;
enum St{GREEN,YELLOW,ALLRED_S,PED,EM_CLEAR,EM_GREEN,FAILSAFE};
St st=GREEN; uint8_t ph=0; uint32_t tSt=0,ext=0,rearSince[4]={0};
volatile bool emgFlag=false; uint8_t emgDir=0; uint8_t ped[4]={0};
Adafruit_MCP23X17 mcpA,mcpB; uint32_t outBits=0; bool i2cOk=true;
// lamp map: approach a -> bits a*4 + {0 red,1 yellow,2 green,3 right arrow}; ped lamps bits 16+a*2 +{0 walk,1 dont}
inline void lamp(uint8_t a,uint8_t k,bool on){on?outBits|=1UL<<(a*4+k):outBits&=~(1UL<<(a*4+k));}
void push(){digitalWrite(LATCH,LOW);for(int b=2;b>=0;b--)shiftOut(DATA,CLK,MSBFIRST,(outBits>>(8*b))&0xFF);digitalWrite(LATCH,HIGH);}
void IRAM_ATTR onEmg(){emgFlag=true;}
// sensor index: lane sensor s = a*6 + lane*2 + {0 stop line,1 rear}; buttons on mcpB pins 8..11
uint32_t readAll(){uint16_t a=mcpA.readGPIOAB(),b=mcpB.readGPIOAB();return (uint32_t)a|((uint32_t)b<<16);} // active LOW
bool sens(uint32_t r,uint8_t a,uint8_t lane,uint8_t pos){return !(r>>(a*6+lane*2+pos)&1);}
uint8_t groupOf(uint8_t p,uint8_t i){return TWO_PHASE?(p==0?(i?2:0):(i?3:1)):p;}
uint8_t nGroups(){return TWO_PHASE?2:4;}
uint8_t members(uint8_t p){return TWO_PHASE?2:1;}
bool inPhase(uint8_t p,uint8_t a){for(uint8_t i=0;i<members(p);i++)if(groupOf(p,i)==a)return true;return false;}
uint8_t load(uint32_t r,uint8_t p){uint8_t n=0;for(uint8_t i=0;i<members(p);i++)for(uint8_t l=0;l<3;l++){uint8_t a=groupOf(p,i);n+=sens(r,a,l,0)+sens(r,a,l,1);}return n;}
void show(uint8_t p,char c){outBits=0;for(uint8_t a=0;a<4;a++){bool in=inPhase(p,a);lamp(a,0,!(in&&c!='R'));lamp(a,1,in&&c=='Y');lamp(a,2,in&&c=='G');}
 for(uint8_t a=0;a<4;a++){outBits|=1UL<<(16+a*2+1);} push();}
bool conflictFree(){for(uint8_t a=0;a<4;a++)for(uint8_t b=a+1;b<4;b++)if((outBits>>(a*4+2)&1)&&(outBits>>(b*4+2)&1)&&(b-a)%2==1)return false;return true;}
void enter(St s,uint8_t p){st=s;ph=p;tSt=millis();ext=0;}
void failsafe(){st=FAILSAFE;}
void beep(uint16_t ms){tone(BUZZ,2000,ms);}
void setup(){Serial.begin(115200);pinMode(DATA,OUTPUT);pinMode(CLK,OUTPUT);pinMode(LATCH,OUTPUT);pinMode(BUZZ,OUTPUT);pinMode(EMG_PIN,INPUT_PULLUP);
 Wire.begin(21,22);i2cOk=mcpA.begin_I2C(0x20)&&mcpB.begin_I2C(0x21);for(int i=0;i<16;i++){mcpA.pinMode(i,INPUT_PULLUP);mcpB.pinMode(i,INPUT_PULLUP);}
 attachInterrupt(digitalPinToInterrupt(EMG_PIN),onEmg,FALLING);
#if ESP_ARDUINO_VERSION_MAJOR>=3
 esp_task_wdt_config_t c={.timeout_ms=3000,.idle_core_mask=0,.trigger_panic=true};esp_task_wdt_init(&c);
#else
 esp_task_wdt_init(3,true);
#endif
 esp_task_wdt_add(NULL);enter(GREEN,0);show(0,'G');}
void loop(){esp_task_wdt_reset();uint32_t now=millis(),el=now-tSt;static uint32_t lastI2c=0;uint32_t r=0xFFFFFFFF;
 if(now-lastI2c>50){lastI2c=now;Wire.beginTransmission(0x20);if(Wire.endTransmission()!=0){i2cOk=false;}else{i2cOk=true;r=readAll();}}
 if(!i2cOk&&st!=FAILSAFE){Serial.println("I2C fault -> fail-safe flashing red");failsafe();}
 for(uint8_t a=0;a<4;a++)if(!(r>>(24+a)&1)||false){ped[a]=1;} // buttons: mcpB pins 8..11 = bits 24..27
 for(uint8_t a=0;a<4;a++){bool rear=false;for(uint8_t l=0;l<3;l++)rear|=sens(r,a,l,1);if(rear){if(!rearSince[a])rearSince[a]=now;}else rearSince[a]=0;}
 if(emgFlag&&st!=FAILSAFE&&st!=EM_CLEAR&&st!=EM_GREEN){emgFlag=false;emgDir=0;/* direction: read 2 extra RF data bits or default North */ beep(300);Serial.println("EMERGENCY override");uint8_t tgt=TWO_PHASE?(emgDir%2):emgDir;if(st==GREEN&&inPhase(ph,emgDir))enter(EM_GREEN,ph);else{show(ph,'Y');enter(EM_CLEAR,tgt);}}
 switch(st){
 case GREEN:{uint8_t cr=0;for(uint8_t p=0;p<nGroups();p++)if(p!=ph)cr+=load(r,p);uint8_t mine=load(r,ph);bool heavy=false;for(uint8_t i=0;i<members(ph);i++){uint8_t a=groupOf(ph,i);if(rearSince[a]&&now-rearSince[a]>=HEAVY_MS)heavy=true;}
  if(el>=MIN_G){bool pr=ped[0]|ped[1]|ped[2]|ped[3];
   if(pr||el>=MAX_G+ext&&cr>0||(el>=MIN_G+ext&&(mine==0||cr>mine+1))){show(ph,'Y');enter(YELLOW,ph);}
   else if(heavy&&mine>0&&cr<=mine&&ext<MAX_G-MIN_G&&el>=MIN_G+ext){ext+=EXT;Serial.printf("Extend green +%lu ms (queue %u vs cross %u)\n",EXT,mine,cr);}}
  break;}
 case YELLOW:if(el>=YEL){show(ph,'R');enter(ALLRED_S,ph);}break;
 case ALLRED_S:if(el>=ALLRED){if(ped[0]|ped[1]|ped[2]|ped[3]){outBits=0;for(uint8_t a=0;a<4;a++){lamp(a,0,true);outBits|=1UL<<(16+a*2);}push();enter(PED,ph);}else{uint8_t n=(ph+1)%nGroups();show(n,'G');enter(GREEN,n);}}break;
 case PED:{if(el>WALK&&((el/500)&1)){for(uint8_t a=0;a<4;a++){outBits&=~(1UL<<(16+a*2));outBits|=1UL<<(16+a*2+1);}}else if(el>WALK){for(uint8_t a=0;a<4;a++)outBits&=~(3UL<<(16+a*2));}push();
  if(el>=WALK+FLASH){memset(ped,0,4);uint8_t n=(ph+1)%nGroups();show(n,'G');enter(GREEN,n);}break;}
 case EM_CLEAR:if(el>=YEL+ALLRED){show(ph,'G');enter(EM_GREEN,ph);}break;
 case EM_GREEN:if(digitalRead(EMG_PIN)==HIGH&&el>5000){/* beacon gone => vehicle cleared */ uint8_t best=0,bl=0;for(uint8_t p=0;p<nGroups();p++){uint8_t l=load(r,p);if(l>=bl){bl=l;best=p;}}show(ph,'R');Serial.printf("Smart recovery -> phase %u (load %u)\n",best,bl);delay(ALLRED);show(best,'G');enter(GREEN,best);}break;
 case FAILSAFE:{bool on=(now/500)&1;outBits=0;for(uint8_t a=0;a<4;a++)lamp(a,0,on);push();break;}}
 if(st!=FAILSAFE&&!conflictFree()){Serial.println("CONFLICT MONITOR TRIPPED");failsafe();}
}
