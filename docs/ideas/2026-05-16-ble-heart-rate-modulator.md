# 💡 Bulb [Experimental]: BLE Heart Rate Modulator

## The Concept
The "BLE Heart Rate Modulator" is an experimental feature that utilizes a user's biological data to control the vintage ARDUINO-YM2149F synthesizer. By connecting to a standard Bluetooth Low Energy (BLE) heart rate monitor, the application can read the live pulse (BPM) and map it continuously to a synthesizer parameter. This introduces a passive, ambient control method where the user's physical state directly influences the audio output.

## Hardware Parity Check
* **Biological Modulation:** The incoming BPM data (typically 40-200 BPM) will be mathematically scaled and mapped to fit the standard 7-bit MIDI CC range (0-127).
* **Target Parameters:** We can map the scaled BPM value to supported ARDUINO-YM2149F MIDI CC parameters, such as CC 3 (Vibrato Depth) or CC 1 (Detune). For example, a higher heart rate could increase the detune amount, simulating tension.
* **No new DSP features:** We strictly generate standard MIDI CC messages for existing, supported parameters, using biological data as the input stream.

## Feasibility Study
This concept is entirely viable using the native **Web Bluetooth API** (`navigator.bluetooth`).

1. **Connection & Discovery:** The API allows the browser to request and connect to standard BLE peripherals, such as heart rate monitors.
2. **Data Streaming:** Once connected, the application can subscribe to notifications to receive a continuous stream of heart rate measurement data.
3. **No External Dependencies:** Web Bluetooth is natively supported in Chromium-based desktop browsers. It requires zero external libraries or SDKs to parse standard GATT profiles.
4. **Desktop Friendly:** Since the application is already a desktop-centric MIDI tool, Web Bluetooth perfectly aligns with the current experimental constraints.
