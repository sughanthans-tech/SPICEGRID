# ⚡ SPICEGRID — Virtual Electronics Laboratory

An interactive, browser-based electronics lab for exploring **analog** and **digital** circuits, plus an **ESP32 smart traffic junction** mini project. Built with plain HTML, CSS and JavaScript: no installs, no build step, no backend.

Change component values, flip switches, watch waveforms and read live calculations to see how each circuit behaves.

**Live site:** https://sughanthans-tech.github.io/SPICEGRID/

## Contents

- [What's inside](#whats-inside)
- [Analog Laboratory](#analog-laboratory)
- [Digital Laboratory](#digital-laboratory)
- [Mini Project: Smart Junction](#mini-project-smart-junction)
- [Getting started](#getting-started)
- [Hosting and custom domain](#hosting-and-custom-domain)
- [Project structure](#project-structure)
- [Tech stack](#tech-stack)
- [Limitations](#limitations)
- [Author](#author)

## What's inside

| Section | What you'll find |
|---|---|
| **Home** (`index.html`) | Landing page with links to both labs and the mini project |
| **Simulation hub** (`simulation.html`) | Pick between the Analog and Digital laboratories |
| **Analog Laboratory** (`analog/`) | 15 simulators across 4 experiment groups |
| **Digital Laboratory** (`digital/`) | 4 experiments covering logic gates, K-maps and universal-gate design |
| **Mini Project** (`Mini project/`) | Smart Junction traffic simulator, showcase page and ESP32 firmware |

Across the labs you can:

- **Interact with circuits**: adjust values and toggle inputs to see the circuit respond
- **See live calculations**: voltage, current, resistance and related quantities update as you change inputs
- **Analyse waveforms**: compare input and output waveforms for the diode and wave-shaping circuits
- **Verify logic**: check digital circuits against truth tables
- **Learn the theory**: working principles and formulae are shown alongside the experiments

## Analog Laboratory

Open from `analog/index.html`.

### 01 · Resistor, LED and battery circuits

| Experiment | File | What you explore |
|---|---|---|
| Resistors in Series | [`resistors-series.html`](analog/resistors-series.html) | Equivalent resistance, voltage distribution and current, with an LED |
| Resistors in Parallel | [`resistors-parallel.html`](analog/resistors-parallel.html) | Equivalent resistance and branch currents, with an LED |
| LED in Series | [`led-series.html`](analog/led-series.html) | Current limiting and voltage distribution |
| LED in Parallel | [`led-parallel.html`](analog/led-parallel.html) | Branch currents and circuit behaviour |
| Batteries in Series | [`batteries-series.html`](analog/batteries-series.html) | Added voltage driving a resistor and LED |
| Batteries in Parallel | [`batteries-parallel.html`](analog/batteries-parallel.html) | Voltage and current sharing |

### 02 · Wheatstone bridge

| Experiment | File | What you explore |
|---|---|---|
| Resistive Wheatstone Bridge | [`wheatstone-bridge.html`](analog/wheatstone-bridge.html) | Balanced and unbalanced bridge using four resistors and two indicator LEDs; remove and reconnect resistors, reverse the supply |

### 03 · Wave shaping and diode circuits

| Experiment | File | What you explore |
|---|---|---|
| Series Clipper | [`series-clipper.html`](analog/series-clipper.html) | Positive and negative series clipping with bias control and waveform view |
| Shunt Clipper | [`shunt-clipper.html`](analog/shunt-clipper.html) | Positive and negative shunt clipping |
| Dual Combination Clipper | [`dual-combination-clipper.html`](analog/dual-combination-clipper.html) | Positive and negative clipping levels using two biased diode branches |
| Simple Clamper | [`clamper.html`](analog/clamper.html) | Capacitor-based DC restoration (positive and negative clamping) |
| Voltage Doubler | [`voltage-doubler.html`](analog/voltage-doubler.html) | Half-wave capacitor–diode voltage doubling, waveform and calculation table |
| Voltage Tripler | [`voltage-tripler.html`](analog/voltage-tripler.html) | Multi-stage voltage multiplication |
| Zener Diode | [`zener-diode.html`](analog/zener-diode.html) | Forward and reverse characteristics, plus line and load regulation experiments |

### 04 · Regulated DC power supply

| Experiment | File | What you explore |
|---|---|---|
| Regulated DC Power Supply | [`regulated-power-supply.html`](analog/regulated-power-supply.html) | AC-to-DC conversion from a 230 V AC input to a regulated 5 V DC output, with an animated half-cycle current flow |

## Digital Laboratory

Open from `digital/index.html`.

| # | Experiment | File | What you explore |
|---|---|---|---|
| 01 | **Switch Logic Circuits** | [`logic-switches.html`](digital/logic-switches.html) | AND, OR, NOT, NAND, NOR and BUFFER built from switches and an LED; follow the current path and compare with the truth table |
| 02 | **Transistor Logic Gates** | [`transistor-gates.html`](digital/transistor-gates.html) | The same six gates as simplified NPN transistor circuits, with a live truth table |
| 03 | **Karnaugh Map Lab** | [`logic-ics.html`](digital/logic-ics.html) | 2- and 3-variable K-maps: define the truth table, get the simplified expression and a generated logic circuit |
| 04 | **4-Variable Boolean Logic Lab** | [`universal-gates.html`](digital/universal-gates.html) | 4×4 K-map with NAND-only and NOR-only implementations, XOR/XNOR circuits, and basic gates built from universal gates |

## Mini Project: Smart Junction

An ESP32-based adaptive traffic controller, demonstrated through a browser simulator. Open `Mini project/index.html` for the showcase page, which embeds the simulator.

**Simulator** (`simulator.html`)

- Top-down four-way junction with left-hand traffic and animated vehicles
- 2-phase and 4-phase signal modes
- Adaptive timing from per-approach arrival rates, queue lengths and waiting time, with min-green, max-green and green-extension settings
- Pedestrian crossing requests with WALK and flashing intervals
- Ambulance dispatch with emergency pre-emption and a recovery phase afterwards
- Live metrics and a decision log, with rush-hour and quiet-night presets and a guided demo
- Block-diagram and circuit-diagram views of the proposed hardware

**Firmware** ([`smart_traffic_esp32.ino`](Mini%20project/smart_traffic_esp32.ino))

- Non-blocking `millis()` state machine covering normal, pedestrian, emergency and fail-safe states
- Three daisy-chained 74HC595 shift registers driving 24 lamp outputs
- Two MCP23017 I/O expanders on I²C reading 24 IR lane sensors and 4 pedestrian buttons
- Emergency input on GPIO 27 (interrupt) and a buzzer on GPIO 26
- Task watchdog, conflict monitor and a fail-safe flashing-red mode
- Requires the **Adafruit MCP23017** Arduino library

More detail: [`Mini project/README.md`](Mini%20project/README.md) and [`Mini project/docs/PROJECT_README.md`](Mini%20project/docs/PROJECT_README.md).

> **Note:** The browser simulator and the ESP32 firmware are separate. They are not connected, and the hardware diagrams are conceptual. This project must not be used to control real traffic signals.

## Getting started

SPICEGRID is a fully static site, so there is nothing to install.

```bash
git clone https://github.com/sughanthans-tech/SPICEGRID.git
cd SPICEGRID
```

**Option 1: open directly.** Double-click `index.html`, or open it in any modern browser.

**Option 2: local server (recommended).**

```bash
# Python 3
python -m http.server 8000
# then visit http://localhost:8000
```

The VS Code **Live Server** extension also works.

Keep the folder structure unchanged so the relative links between pages keep working. The pages load the Inter and Orbitron fonts from Google Fonts, so an internet connection is needed for the intended typography; without it the browser falls back to default fonts.

## Hosting and custom domain

The site is hosted with **GitHub Pages**, deployed straight from the `main` branch.

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**, then choose `main` and `/ (root)`.
3. Save. After a minute or two the site is live at `https://sughanthans-tech.github.io/SPICEGRID/`. Every merge to `main` updates it automatically.

**Custom domain (optional).** Enter the domain under **Settings → Pages → Custom domain**, then add these records at your domain registrar:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `sughanthans-tech.github.io` |

Once GitHub's DNS check passes, tick **Enforce HTTPS**. DNS changes can take from a few minutes up to a day to take effect. These addresses are the ones GitHub publishes in its custom domain documentation; check that page if the DNS check fails.

## Project structure

```text
SPICEGRID/
├── index.html                 # Landing page
├── simulation.html            # Analog / Digital lab chooser
├── favicon.svg                # Site icon (modern browsers)
├── favicon.ico                # Site icon (fallback)
├── apple-touch-icon.png       # Icon for iOS home screens
├── css/
│   └── style.css              # Shared styles
├── js/                        # Standalone scripts (the pages currently embed their own JavaScript)
├── analog/
│   ├── index.html             # Analog lab hub
│   └── *.html                 # 15 circuit simulators
├── digital/
│   ├── index.html             # Digital lab hub
│   ├── logic-switches.html
│   ├── transistor-gates.html
│   ├── logic-ics.html         # 2- and 3-variable K-map
│   └── universal-gates.html   # 4-variable K-map and universal gates
└── Mini project/
    ├── index.html             # Showcase page
    ├── simulator.html         # Smart Junction simulator
    ├── smart_traffic_esp32.ino
    ├── README.md
    └── docs/PROJECT_README.md
```

## Tech stack

- **HTML5** for structure, with inline **SVG** circuit diagrams
- **CSS3** for layout and theming
- **Vanilla JavaScript** for simulation logic and calculations
- **HTML Canvas** for waveform plots and the traffic junction animation
- **Arduino C++** (ESP32) for the mini project firmware
- **GitHub Pages** for hosting

No frameworks, bundlers or package managers are used.

## Limitations

- The simulators are **educational models**. Diodes, transistors and sensors are simplified, so results illustrate concepts rather than replace SPICE-level simulation or bench measurements.
- Pages are designed for laptop and desktop screens. Some simulator pages, such as the Series Clipper and the Smart Junction simulator, overflow horizontally on phones.
- The Smart Junction hardware design has not been verified as a physical build.

## Author

**Sughanthan S** · B.E. Electronics and Communication Engineering, Bannari Amman Institute of Technology

GitHub: [@sughanthans-tech](https://github.com/sughanthans-tech)
