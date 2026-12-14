
const app = document.getElementById("waveLab");

const kind = app.dataset.kind;
const topology = app.dataset.topology;

const isClipper = kind === "clipper";

app.innerHTML = `
<style>
.wave-wrap{max-width:1150px;margin:auto;padding:25px 18px 60px;color:#f3f6ff;font-family:Arial,sans-serif}
.wave-wrap h1{font-size:clamp(28px,5vw,42px)}
.wave-sub{color:#aab7d4;line-height:1.7}
.wave-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.wave-panel{background:#111832;border:1px solid #29375c;border-radius:15px;padding:20px;margin-top:20px}
.wave-panel h2{color:#00d9ff;font-size:20px;margin-top:0}
.wave-control{margin:18px 0}
.wave-control label{display:flex;justify-content:space-between;gap:10px;margin-bottom:8px;color:#dce7ff}
.wave-control input{width:100%;accent-color:#00d9ff}
.wave-control select{width:100%;padding:10px;background:#080f27;color:white;border:1px solid #40547e;border-radius:8px}
.wave-value{background:#0b122b;border:1px solid #29375c;padding:14px;border-radius:9px}
.wave-value span{display:block;color:#aab7d4;font-size:13px;margin-bottom:7px}
.wave-value strong{color:#b6ff4a;font-size:21px}
.wave-values{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.wave-canvas{width:100%;background:#080f27;border-radius:10px;display:block}
.wave-note{color:#aab7d4;line-height:1.7}
.wave-schematic{width:100%;background:#080f27;border-radius:10px}
.wave-equation{background:#080f27;padding:15px;border-radius:9px;line-height:1.9;color:#dce7ff;overflow-wrap:anywhere}
.wave-button{background:#00d9ff;color:#080b20;padding:11px 17px;border:0;border-radius:8px;font-weight:bold;cursor:pointer}
@media(max-width:750px){.wave-grid{grid-template-columns:1fr}}
</style>

<div class="wave-wrap">
<nav style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
<a href="index.html" style="color:#00d9ff;text-decoration:none"><- Analog Laboratory</a>
<a href="../index.html" style="color:#00d9ff;text-decoration:none">SPICEGRID Home</a>
</nav>

<h1 id="pageTitle"></h1>
<p class="wave-sub" id="pageDescription"></p>

<div class="wave-grid">
<section class="wave-panel">
<h2>Simulation Controls</h2>

<div class="wave-control">
<label>Bias Selection</label>
<select id="biasType">
<option value="positive">Positive Bias</option>
<option value="negative">Negative Bias</option>
</select>
</div>

<div class="wave-control">
<label>Input Peak Voltage: <strong id="ampValue">10 V</strong></label>
<input id="amplitude" type="range" min="2" max="20" value="10">
</div>

<div class="wave-control">
<label>Bias Voltage: <strong id="biasValue">2 V</strong></label>
<input id="bias" type="range" min="0" max="10" step="0.5" value="2">
</div>

<div class="wave-control">
<label>Input Frequency: <strong id="freqValue">50 Hz</strong></label>
<input id="frequency" type="range" min="10" max="100" value="50">
</div>

<button class="wave-button" id="resetWave">Reset Simulation</button>

<div class="wave-equation" style="margin-top:18px" id="working"></div>
</section>

<section class="wave-panel">
<h2>Circuit Diagram</h2>
<svg class="wave-schematic" viewBox="0 0 600 300" role="img" aria-label="Educational wave shaping circuit">
<g fill="none" stroke="#00d9ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
<path id="mainWire" d="M60 145 H170"/>
<path d="M60 125 V165 M45 145 H75"/>
<path id="componentWire" d="M170 145 H240 M350 145 H430 V145 H510"/>
<path d="M510 145 V225 H170 V145"/>
</g>

<g id="circuitComponents"></g>
<g fill="#eaf2ff" font-size="15" font-weight="bold">
<text x="60" y="105" text-anchor="middle">INPUT</text>
<text x="530" y="125" text-anchor="middle">OUTPUT</text>
</g>
<text x="300" y="275" text-anchor="middle" fill="#aab7d4" font-size="14" id="topologyLabel"></text>
</svg>
<p class="wave-note" id="circuitDescription"></p>
</section>
</div>

<section class="wave-panel">
<h2>Input and Output Waveforms</h2>
<canvas id="waveCanvas" class="wave-canvas" width="900" height="420"></canvas>
<p class="wave-note">Cyan: input waveform. Green: output waveform. The horizontal axis represents time and the vertical axis represents voltage.</p>
</section>

<section class="wave-panel">
<h2>Live Results</h2>
<div class="wave-values">
<div class="wave-value"><span>Input Peak Voltage</span><strong id="inputResult">10 V</strong></div>
<div class="wave-value"><span>Output Maximum</span><strong id="maxResult">10 V</strong></div>
<div class="wave-value"><span>Output Minimum</span><strong id="minResult">-10 V</strong></div>
<div class="wave-value"><span>Diode State</span><strong id="diodeResult">ON / OFF</strong></div>
</div>
<h2 style="margin-top:25px">Working and Calculations</h2>
<div class="wave-equation" id="calculation"></div>
</section>

<section class="wave-panel">
<h2>Observation</h2>
<p class="wave-note" id="observation"></p>
</section>
</div>
`;

const $ = id => document.getElementById(id);
const canvas = $("waveCanvas");
const ctx = canvas.getContext("2d");

$("pageTitle").textContent =
    `${topology === "series" ? "Series" : "Shunt"} ${isClipper ? "Clipper" : "Clamper"}`;

$("pageDescription").textContent = isClipper
    ? "Investigate how a diode clips selected portions of an AC waveform using positive and negative bias."
    : "Investigate how a capacitor and diode shift an AC waveform above or below the reference level.";

$("topologyLabel").textContent =
    topology.toUpperCase() + " " + kind.toUpperCase();

function drawCircuit(){
    const g = $("circuitComponents");

    if(isClipper){
        if(topology === "series"){
            g.innerHTML = `
            <path d="M170 145 H230" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M230 145 L260 115 L290 145 L260 175 Z" fill="#15213d" stroke="#b6ff4a" stroke-width="3"/>
            <path d="M290 115 V175" stroke="#ff4fa3" stroke-width="4"/>
            <path d="M290 145 H350" stroke="#00d9ff" stroke-width="4"/>
            <text x="260" y="90" fill="#eaf2ff" text-anchor="middle">D1</text>
            <text x="260" y="205" fill="#aab7d4" text-anchor="middle">Series diode</text>`;
        }else{
            g.innerHTML = `
            <path d="M280 145 V205 H350" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M280 145 V80 H350" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M350 80 V205" stroke="#00d9ff" stroke-width="4"/>
            <path d="M330 120 L350 145 L370 120" stroke="#b6ff4a" stroke-width="4" fill="none"/>
            <path d="M330 145 H370" stroke="#ff4fa3" stroke-width="4"/>
            <text x="395" y="145" fill="#eaf2ff">D1</text>
            <text x="350" y="230" fill="#aab7d4" text-anchor="middle">Shunt diode branch</text>`;
        }
    }else{
        if(topology === "series"){
            g.innerHTML = `
            <path d="M170 145 H215 M265 145 H315" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M215 115 V175 M265 115 V175" stroke="#b6ff4a" stroke-width="4"/>
            <path d="M315 145 H350" stroke="#00d9ff" stroke-width="4"/>
            <path d="M350 145 V205 H430" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M400 175 L430 205 L460 175" stroke="#ff4fa3" stroke-width="3" fill="none"/>
            <text x="240" y="95" fill="#eaf2ff" text-anchor="middle">C1</text>
            <text x="430" y="160" fill="#eaf2ff" text-anchor="middle">D1</text>`;
        }else{
            g.innerHTML = `
            <path d="M170 145 H220 M280 145 H430" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M220 115 V175 M280 115 V175" stroke="#b6ff4a" stroke-width="4"/>
            <path d="M430 145 V205 H500" stroke="#00d9ff" stroke-width="4" fill="none"/>
            <path d="M460 175 L490 205 L520 175" stroke="#ff4fa3" stroke-width="3" fill="none"/>
            <text x="250" y="95" fill="#eaf2ff" text-anchor="middle">C1</text>
            <text x="490" y="160" fill="#eaf2ff" text-anchor="middle">D1</text>`;
        }
    }

    $("circuitDescription").textContent = isClipper
        ? (topology === "series"
            ? "The diode is connected in series with the load. It conducts or blocks according to its bias and clips the selected waveform portion."
            : "The diode is connected in a shunt branch across the output. When it conducts, it limits the output voltage.")
        : (topology === "series"
            ? "The capacitor is in series with the signal path. The diode and reference source establish the clamping level."
            : "The capacitor is in the signal path and the diode is connected in a shunt branch to establish the clamping level.");
}

function update(){
    const A = Number($("amplitude").value);
    const B = Number($("bias").value);
    const f = Number($("frequency").value);
    const positive = $("biasType").value === "positive";
    const diodeDrop = 0.7;
    const threshold = B + diodeDrop;

    $("ampValue").textContent = A + " V";
    $("biasValue").textContent = B + " V";
    $("freqValue").textContent = f + " Hz";

    const input = [];
    const output = [];

    for(let i=0;i<=600;i++){
        const angle = 2*Math.PI*2*i/600;
        const vin = A*Math.sin(angle);
        let vout;

        if(isClipper){
            const limit = positive ? threshold : -threshold;
            vout = positive ? Math.min(vin,limit) : Math.max(vin,limit);
        }else{
            // Idealized biased clamper waveform
            vout = positive
                ? vin + A + B
                : vin - A - B;
        }

        input.push(vin);
        output.push(vout);
    }

    const max = Math.max(...output);
    const min = Math.min(...output);

    drawGraph(input,output);

    $("inputResult").textContent = A.toFixed(2)+" V";
    $("maxResult").textContent = max.toFixed(2)+" V";
    $("minResult").textContent = min.toFixed(2)+" V";

    if(isClipper){
        $("diodeResult").textContent =
            positive ? "Conducts on positive peaks" : "Conducts on negative peaks";

        $("working").innerHTML =
            `<strong>${positive ? "Positive" : "Negative"} biased clipping</strong><br>
            Clipping level = ${positive ? "+" : "&minus;"}(Vbias + VD)<br>
            = ${positive ? "+" : "&minus;"}(${B.toFixed(2)} + 0.7)<br>
            = ${positive ? "+" : "&minus;"}${threshold.toFixed(2)} V<br>
            The selected waveform peaks are limited at this level.`;

        $("calculation").innerHTML =
            `Input: Vin = ${A} sin(Ï‰t)<br>
            Bias voltage = ${B} V<br>
            Approximate diode drop = 0.7 V<br>
            Clipping reference = ${positive ? "+" : "&minus;"}${threshold.toFixed(2)} V<br>
            Output maximum = ${max.toFixed(2)} V<br>
            Output minimum = ${min.toFixed(2)} V`;

        $("observation").textContent = positive
            ? "The positive portion of the input waveform is clipped at the selected positive reference level. The negative portion is allowed to pass in this idealized model."
            : "The negative portion of the input waveform is clipped at the selected negative reference level. The positive portion is allowed to pass in this idealized model.";
    }else{
        $("diodeResult").textContent = "Conducts near clamp level";

        $("working").innerHTML =
            `<strong>${positive ? "Positive" : "Negative"} biased clamping</strong><br>
            Input peak = Â±${A} V<br>
            Bias reference = ${positive ? "+" : "&minus;"}${B} V<br>
            The capacitor shifts the waveform's DC level.`;

        $("calculation").innerHTML =
            `Input waveform: Vin = ${A} sin(Ï‰t)<br>
            Bias voltage = ${B} V<br>
            Ideal positive clamper: Vout = Vin + Vpeak + Vbias<br>
            Ideal negative clamper: Vout = Vin &minus; Vpeak &minus; Vbias<br>
            Output maximum = ${max.toFixed(2)} V<br>
            Output minimum = ${min.toFixed(2)} V`;

        $("observation").textContent = positive
            ? "The positive clamper shifts the complete waveform upward. The negative peak is held near the positive reference level."
            : "The negative clamper shifts the complete waveform downward. The positive peak is held near the negative reference level.";
    }
}

function drawGraph(input,output){
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);

    const maxV=Math.max(22,...input.map(Math.abs),...output.map(Math.abs));
    const scale=(h-65)/(2*maxV);
    const mid=h/2;

    ctx.strokeStyle="#263758";
    ctx.lineWidth=1;

    for(let i=0;i<=10;i++){
        const x=45+i*(w-75)/10;
        ctx.beginPath();ctx.moveTo(x,25);ctx.lineTo(x,h-35);ctx.stroke();
    }

    for(let i=0;i<=8;i++){
        const y=25+i*(h-60)/8;
        ctx.beginPath();ctx.moveTo(45,y);ctx.lineTo(w-25,y);ctx.stroke();
    }

    ctx.strokeStyle="#aab7d4";
    ctx.beginPath();ctx.moveTo(45,mid);ctx.lineTo(w-25,mid);ctx.stroke();

    function plot(data,color){
        ctx.strokeStyle=color;
        ctx.lineWidth=3;
        ctx.beginPath();

        data.forEach((v,i)=>{
            const x=45+i*(w-75)/(data.length-1);
            const y=mid-v*scale;
            if(i===0)ctx.moveTo(x,y);
            else ctx.lineTo(x,y);
        });

        ctx.stroke();
    }

    plot(input,"#00d9ff");
    plot(output,"#b6ff4a");

    ctx.fillStyle="#00d9ff";
    ctx.font="bold 15px Arial";
    ctx.fillText("INPUT",55,20);

    ctx.fillStyle="#b6ff4a";
    ctx.fillText("OUTPUT",145,20);

    ctx.fillStyle="#aab7d4";
    ctx.font="13px Arial";
    ctx.fillText("0 V",12,mid-5);
    ctx.fillText("Time ->",w-90,h-10);
}

["amplitude","bias","frequency","biasType"].forEach(id=>{
    $(id).addEventListener("input",update);
    $(id).addEventListener("change",update);
});

$("resetWave").addEventListener("click",()=>{
    $("amplitude").value=10;
    $("bias").value=2;
    $("frequency").value=50;
    $("biasType").value="positive";
    update();
});

drawCircuit();
update();
</script>
</body>
</html>

