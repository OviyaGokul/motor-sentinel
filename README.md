# Motor Sentinel
**Industrial motor digital twin & explainable condition monitoring**

An engineering portfolio prototype that combines steady-state electrical motor modeling, vibration signal processing, fault diagnostics, reproducible verification and an interactive operator interface.

## Run locally
Requires Node.js 20+; no third-party dependencies.
```sh
npm start
npm test
npm run benchmark
```
Open http://localhost:8080. Select a fault, vary mechanical load, inspect the waveform and frequency spectrum, and export synthetic telemetry. The web interface can also be hosted statically with GitHub Pages.

## Engineering architecture
```mermaid
flowchart LR
  A[Voltage and torque inputs] --> B[DC motor steady-state model]
  B --> C[Electrical telemetry]
  B --> D[Synthetic vibration generator]
  D --> E[Hann-windowed DFT]
  E --> F[Explainable fault classifier]
  C --> F
  F --> G[Operator dashboard and CSV]
```
The model uses V = IR + Kω and K I = τ + Bω, with R=0.8 Ω, K=0.075 SI and B=0.0005 N·m·s/rad. Power conservation is verified numerically. The thermal value is a deliberately simplified steady-state copper-loss proxy, not a calibrated temperature prediction. The 512 Hz synthetic vibration signal contains shaft-order components and a scenario-specific 120 Hz component. Actual bearing frequencies depend on bearing geometry and speed. The Hann-windowed DFT estimates amplitude; threshold rules produce diagnostic evidence.

| Supported scenario | Diagnostic evidence |
|---|---|
| Healthy | Indicators below configured thresholds |
| Rotor imbalance | Increased shaft-order amplitude |
| Bearing anomaly | Increased synthetic 120 Hz component |
| Overload | Increased current |
| Undervoltage | Supply below threshold |

## Verification
Run `npm test` for deterministic tests of energy conservation, detection logic, input validation and reproducibility. `npm run benchmark` evaluates a seeded sweep across 150 synthetic cases and prints a confusion matrix. This is a model-consistency benchmark, not real-world accuracy; fault generation and detection share assumptions. Results do not generalize to physical motors.

## Hardware integration roadmap
A future low-voltage bench could acquire motor voltage/current via a suitable protected sensor, and vibration via an accelerometer connected to an ESP32. Characterize sampling and anti-alias filtering before comparing real measurements with simulated data. Validate against independently collected labeled healthy/fault measurements. Add isolated communication to a monitoring host. Do not use the prototype as a motor protection system or connect it to mains.

## Interview discussion
- Explain the current/torque and speed/back-EMF relationships.
- Demonstrate the effect of load and the difference between electrical and vibration faults.
- Discuss spectral leakage, acquisition aliasing and why synthetic benchmark accuracy is not field validation.
- Propose a real hardware validation plan and independent test dataset.

## Scope
Software prototype, developed with AI assistance; no physical motor, deployed industrial controller, PCB fabrication or field testing is claimed. Thresholds are illustrative, not certified. This is neither a safety-rated controller nor a predictive-maintenance product validated in service.

