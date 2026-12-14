# Smart Junction – ESP32 Adaptive Traffic Controller Simulator

A browser-based traffic-junction simulator that demonstrates adaptive traffic-signal timing, pedestrian requests, emergency-vehicle preemption, and a conceptual ESP32 hardware design.

The current project interface and simulator behaviour are implemented in `index.html`. The website is intended for laptop and desktop browsers.

> **Project status:** This repository contains a software simulation and hardware diagrams. The diagrams describe a proposed ESP32-based implementation; they do not, by themselves, demonstrate that the physical circuit has been assembled, tested, or connected to the browser simulator. This project is not intended to control public-road traffic signals.

## Features

### Traffic-junction simulation
- Top-down, four-way intersection visualisation.
- Left-hand-traffic layout.
- Two signal operating modes:
  - **2-phase:** North–South and East–West approaches are served as opposing pairs.
  - **4-phase:** Each approach is served individually.
- Animated cars, buses, trucks, and emergency vehicles.
- Vehicle movement responds to signal states, stopping conditions, and other vehicles.

### Adaptive signal control
- Traffic arrival rates can be adjusted separately for North, East, South, and West.
- Queue lengths and waiting time contribute to phase decisions.
- Minimum-green and maximum-green timing parameters.
- Green extension behaviour using the simulated rear-sensor / heavy-queue condition.
- Yellow and all-red clearance intervals.
- A decision log explains signal changes and selected traffic-control actions.

### Pedestrian requests
- A pedestrian request button is available for each approach.
- Requests are queued for a pedestrian phase.
- The pedestrian phase includes configurable WALK and flashing intervals.
- Pedestrians are animated across the junction.

### Emergency-vehicle simulation
- An ambulance can be dispatched from any of the four approaches.
- Detection method choices are shown in the interface:
  - RF beacon
  - Acoustic
  - Both
- The simulator models detection range and reliability, then uses emergency pre-emption to give the detected ambulance's approach priority.
- Other vehicles may move aside in the simulation to make room.
- After an emergency vehicle clears, the controller uses a recovery phase selection before normal operation resumes.

**Note:** The displayed detection method and reliability are simulation parameters, not measurements of real RF or acoustic hardware performance. In the current JavaScript implementation, the `Both` option uses the same 150 m range and 99% probability branch as the default non-acoustic option; it does not perform two separate sensor checks.

### Controls and presets
- Pause and resume the simulation.
- Adjust simulation speed (1×, 2×, 5×, or 10×).
- Switch between dark and light themes.
- Apply a demo timing preset.
- Run or stop a guided demonstration.
- Apply Rush Hour North–South and Quiet Night traffic-rate presets.
- Manually add cars and buses to individual approaches.

### Metrics
The interface displays:
- Average waiting time of vehicles that have passed the junction.
- Number of vehicles that have passed.
- Current queue length for North, East, South, and West.

### Hardware diagrams
The Hardware section provides two views:
- **Schematic (block diagram):** A high-level view of the proposed sensor, controller, output, and alert subsystems.
- **Circuit diagram:** A more detailed conceptual wiring view showing the ESP32, shift registers, I/O expanders, sensors, buttons, and optional microphone.

The diagrams are documentation visuals embedded in the HTML. They do not establish electrical compatibility, component availability, or a verified hardware build.

## Interface controls

| Control | Purpose |
|---|---|
| Mode | Switch between 2-phase and 4-phase operation |
| Pause | Pause or resume simulation updates |
| Speed | Change simulation speed |
| Demo timing | Apply shorter demonstration timing values |
| Light / dark | Switch the interface theme |
| Play demo | Start or stop the guided demonstration |
| Download firmware | Download `smart_traffic_esp32.ino` from the same directory, if that file is present |
| Traffic sliders | Set arrival rates for each approach |
| + Car / + Bus | Add a vehicle to the selected approach |
| Rush hour N–S | Apply higher North–South traffic rates |
| Quiet night | Apply low traffic rates on all approaches |
| Ped N / E / S / W | Request a pedestrian crossing phase |
| Dispatch ambulance | Add an ambulance and select its approach and detection option |
| Parameters | Adjust signal and pedestrian timing values |
| Hardware toggle | Switch between the block diagram and circuit diagram |

## Default simulation parameters

The normal startup values in `index.html` are:

| Parameter | Default | Meaning |
|---|---:|---|
| Min green | 8 s | Minimum green interval |
| Max green | 30 s | Base maximum-green setting used by the phase logic |
| Extension | 5 s | Green extension increment |
| Yellow | 3 s | Yellow interval |
| All-red | 2 s | All-red clearance interval |
| Walk | 7 s | Pedestrian WALK interval |
| Flash | 8 s | Flashing pedestrian interval |
| Heavy | 3 s | Heavy-traffic timing parameter |

The **Demo timing** preset changes these values to shorter intervals so that the guided demonstration progresses more quickly.

The traffic-rate sliders are measured in simulated vehicles per minute. Each approach has its own rate.

## How to run

1. Download or clone the project files.
2. Keep `index.html` in the project folder.
3. Open `index.html` in a modern desktop browser, or use the VS Code Live Server extension.
4. Use the controls in the page to explore the simulation.

The **Download firmware** button expects a file named `smart_traffic_esp32.ino` in the same directory as `index.html`. If the firmware file is missing or stored elsewhere, the download link will not work.

## Project files

A typical project folder may contain:

```text
Smart-Junction/
├── index.html
├── README.md
└── smart_traffic_esp32.ino
```

- `index.html` — simulator interface, styles, simulation logic, and embedded hardware diagrams.
- `README.md` — project overview and usage documentation.
- `smart_traffic_esp32.ino` — separate ESP32 firmware file referenced by the download button, if included in the project.

The HTML simulator runs independently in the browser. The current page does not establish a live connection between the browser simulation and an ESP32 board.

## Implementation overview

The simulator is implemented as a self-contained HTML page:
- **HTML** defines the interface and controls.
- **CSS** provides the dark/light themes and desktop layout.
- **JavaScript** implements vehicle movement, signal-state transitions, pedestrian requests, emergency dispatch and detection simulation, metrics, logging, and drawing.
- **HTML Canvas** renders the animated junction.
- **Inline SVG** displays the hardware diagrams.

No external JavaScript or CSS framework is required by the supplied `index.html`.

## Scope and limitations

- This is an educational and demonstration simulator, not a certified traffic-control system.
- The browser simulation does not communicate with physical sensors, signal lamps, or an ESP32 board.
- The hardware diagrams are conceptual documentation and require independent electrical and firmware validation before any physical prototype is considered.
- Detection probabilities, vehicle dynamics, sensor behaviour, and traffic conditions are simplified models.
- Browser testing of the interface does not prove the safety or reliability of a physical traffic controller.
- The current layout is designed for laptop and desktop screens; mobile layout support is not a project target.

## Possible future improvements

- Improve the interface's visual consistency and ease of use.
- Add clearer explanations for controls and parameter settings.
- Expand automated and manual test coverage for unusual traffic and emergency scenarios.
- Clarify and document the intended behaviour of maximum-green extensions, emergency detection options, and emergency timeout handling.
- Keep the simulator documentation and ESP32 firmware documentation aligned as the project develops.

## Safety note

Do not connect this prototype to public-road traffic infrastructure or use it to control real traffic. Any physical prototype should remain an isolated, supervised educational setup and undergo appropriate engineering, electrical, and safety review.
