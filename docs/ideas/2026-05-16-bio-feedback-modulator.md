# 💡 Bulb [Experimental]: Bio-Feedback Modulator

## The Concept: "Bio-Feedback Modulator"

The idea is to bridge human physiology with vintage sound synthesis by connecting a standard Bluetooth Low Energy (BLE) Heart Rate Monitor directly to the web application.

By capturing the user's live Heart Rate (BPM) via the native Web Bluetooth API, we can generate a continuous, autonomous stream of MIDI CC data. As the user's heart rate increases or decreases, it organically sweeps a mapped synthesizer parameter. For example, a resting heart rate might produce a slow vibrato, while an elevated heart rate accelerates the vibrato speed, turning the performer's physical state into an expressive, experimental control surface.

## Hardware Parity Check

*   **Continuous Modulation:** The continuous stream of BPM values will be mathematically mapped to the 0-127 standard MIDI CC range.
*   **Target Parameters:** The mapped heart rate can control any of the supported ARDUINO-YM2149F MIDI CC parameters, particularly those suited to continuous modulation like CC 1 (Detune), CC 3 (Vibrato Amount), or CC 2 (Vibrato Rate).
*   **No new DSP features:** We are strictly sending standard 7-bit MIDI CC messages to existing, supported parameters based on physiological data.

## Feasibility Study

This feature relies on the native `navigator.bluetooth` API, providing zero-dependency access to BLE peripherals directly from a modern browser:

1.  **Web Bluetooth API (`navigator.bluetooth`):**
    *   Allows the web app to prompt the user to securely pair with a nearby BLE Heart Rate Monitor using the standard `"heart_rate"` GATT service.
2.  **Characteristics & Notifications:**
    *   Once connected, the app subscribes to the `Heart Rate Measurement` characteristic (`0x2A37`).
    *   The API fires `characteristicvaluechanged` events continuously as the device transmits new heart rate data, providing a steady, low-latency stream.
3.  **Data Parsing & Mapping:**
    *   The raw byte buffer from the notification is parsed to extract the current BPM (an integer, typically 40-200).
    *   This BPM value is then scaled to a 7-bit MIDI CC value (0-127) using a mapping function (e.g., mapping a 60-150 BPM range to a 0-127 MIDI range).
4.  **Desktop Environment:** This feature is perfectly suited for desktop environments where the user is seated with the connected hardware and wearing a BLE chest strap or smartwatch, satisfying the desktop-centric constraints.