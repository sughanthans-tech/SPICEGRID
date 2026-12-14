# ⚡ SPICEGRID — Virtual Electronics Laboratory

SPICEGRID is a browser-based virtual electronics lab. It lets students explore analog and digital circuits through interactive simulations: change component values, watch the circuit respond, and check the calculations. It also includes **Smart Junction**, an ESP32-based adaptive traffic-signal mini project with its own simulator and firmware.

Everything is plain HTML, CSS and JavaScript. There is no build step, no framework and no install.

---

## Contents

- [Laboratories](#laboratories)
  - [Analog Laboratory](#analog-laboratory)
  - [Digital Laboratory](#digital-laboratory)
  - [Mini Project: Smart Junction](#mini-project-smart-junction)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Tech stack](#tech-stack)
- [Limitations](#limitations)
- [Contributing](#contributing)

---

## Laboratories

### Analog Laboratory

15 interactive experiments, in three groups (`analog/`).

| Group | Experiments |
|---|---|
| **01 – Resistor, LED and battery circuits** | Resistors in series (with LED), resistors in parallel (with LED), LED in series, LEDs in parallel, batteries in series, batteries in parallel |
| **02 – Wheatstone bridge** | Resistive Wheatstone bridge with balanced and unbalanced conditions, shown with two indicator LEDs |
| **03 – Wave shaping and diode circuits** | Series clipper, shunt clipper, dual combination clipper, clamper, voltage doubler, voltage tripler, Zener diode, regulated DC power supply |

The experiments show equivalent resistance, current, voltage distribution and branch currents. The wave-shaping experiments add live waveform plots with bias control.

### Digital Laboratory

4 experiments (`digital/`).

| # | Experiment | What it covers |
|---|---|---|
| 01 | Logic gates using switches | Basic logic functions built from switches, resistors and LEDs |
| 02 | Transistor logic gates | Transistor-based gates and base-resistance calculations |
| 03 | 3-variable Karnaugh map | K-map simplification of three-variable Boolean functions |
| 04 | 4-variable Boolean logic lab | Boolean functions implemented with universal (NAND/NOR) gates |

### Mini Project: Smart Junction

An adaptive traffic-signal controller for a four-way junction, in `Mini project/`.

- **Browser simulator** (`simulator.html`): a top-down animated intersection with 2-phase and 4-phase signal modes, adjustable traffic rates per approach, queue-based adaptive green timing, pedestrian requests and ambulance pre-emption, plus live metrics and a decision log.
- **ESP32 firmware** (`smart_traffic_esp32.ino`): a non-blocking, millis()-based state machine with a task watchdog, a signal-conflict monitor and an I²C fail-safe.
  - **Outputs:** 3× 74HC595 shift registers drive 24 lamps.
  - **Inputs:** 2× MCP23017 expanders read 24 IR lane sensors and 4 pedestrian buttons.
  - **Emergency input:** GPIO 27 takes an RF receiver or bench button, with a buzzer on GPIO 26.
- **Showcase site** (`index.html`) and project documentation (`docs/PROJECT_README.md`).

> The simulator and the firmware are separate: the browser page does not communicate with an ESP32. The hardware diagrams are conceptual and not a verified physical build. This is an educational project and must not be used to control real traffic signals.

---

## Getting started

### Option 1: Open directly

1. Clone the repository:
   ```bash
   git clone https://github.com/shasibusan/SPICEGRID.git
   cd SPICEGRID
   ```
2. Open `index.html` in a modern desktop browser.

### Option 2: Run a local server (recommended)

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. VS Code's **Live Server** extension also works.

Keep the folder structure unchanged. The pages link to each other with relative paths, including `Mini project/`, whose name contains a space.

An internet connection is only needed for the Google Fonts (Inter and Orbitron). Without one, the pages fall back to default fonts.

### Flashing the firmware (optional)

1. Install the Arduino IDE with ESP32 board support (Arduino core 2.x or 3.x).
2. Install the **Adafruit MCP23017** library.
3. Open `Mini project/smart_traffic_esp32.ino`, select your ESP32 board and upload.

---

## Project structure

```
SPICEGRID/
├── index.html              # Landing page
├── simulation.html         # Lab selector (Analog / Digital)
├── css/
│   └── style.css           # Shared styles
├── js/
│   ├── main.js
│   └── wave-shaping.js     # Shared clipper/clamper waveform engine
├── analog/                 # 15 analog experiments + index.html
├── digital/                # 4 digital experiments + index.html
└── Mini project/
    ├── index.html          # Smart Junction showcase
    ├── simulator.html      # Traffic junction simulator
    ├── smart_traffic_esp32.ino
    └── docs/
        └── PROJECT_README.md
```

---

## Tech stack

- HTML5, CSS3 and vanilla JavaScript
- Canvas and inline SVG for waveforms, schematics and animation
- Arduino C++ (ESP32) for the traffic-controller firmware
- No external JavaScript libraries or frameworks

---

## Limitations

- The simulations are simplified educational models. They are not a substitute for SPICE-level analysis or real bench measurements.
- The pages are designed mainly for laptop and desktop browsers.
- The Smart Junction hardware diagrams and firmware need independent validation before any physical prototype is built.

---

## Contributing

Suggestions and improvements are welcome. Open an issue or submit a pull request describing what you would like to add or change.
