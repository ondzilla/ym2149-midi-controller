# 💡 Bulb [Experimental]: BLE Heartbeat Modulator

## The Concept

The "BLE Heartbeat Modulator" is an experimental feature that utilizes standard Bluetooth Low Energy (BLE) heart rate monitors to dynamically modulate vintage sound parameters based on the user's biological state.

By mapping continuous heart rate data to synth parameters, the performance becomes emotionally responsive. For example, as a performer plays a more intense passage, their rising heart rate could naturally increase the Vibrato Depth or Arpeggiator Rate, creating an organic feedback loop between the human body and the 1980s silicon.

## Hardware Parity Check

*   **Continuous Modulation:** The beats-per-minute (BPM) value obtained from the BLE sensor will be mathematically scaled and constrained to fit within the standard 7-bit MIDI CC range (0-127).
*   **Target Parameters:** The heart rate data can be mapped to supported ARDUINO-YM2149F MIDI CC parameters, such as CC 2 (Vibrato Rate), CC 5 (Arpeggiator Rate), or CC 1 (Detune).
*   **No new DSP features:** We are strictly sending standard MIDI CC messages for existing, supported parameters, using a novel biological input method.

## Feasibility Study

This feature leverages the standard Web Bluetooth API, ensuring an experimental interaction without relying on heavy external machine learning or complex hardware translation libraries:

1.  **Web Bluetooth API (`navigator.bluetooth`):**
    *   This native browser API allows secure, user-initiated pairing with BLE peripherals.
    *   It is natively supported in modern Chromium-based desktop browsers, fitting the desktop-centric application constraints.
2.  **Standard GATT Profile:**
    *   Heart rate monitors use the standardized Bluetooth GATT (Generic Attribute Profile) Heart Rate Service (`0x180D`) and Heart Rate Measurement characteristic (`0x2A37`).
    *   This standardization means we can read the BPM value directly using basic DataView parsing built into JavaScript, avoiding any third-party dependencies.
3.  **Data Processing & Smoothing:**
    *   The application will subscribe to characteristic value change events.
    *   Since raw heart rate data can fluctuate quickly, a simple low-pass filter or moving average algorithm (implemented in plain JavaScript) will be applied to the BPM stream before mapping to prevent sudden, jarring MIDI jumps.

## Implementation Notes

1.  **UI Component:** Create a `<HeartbeatModulator>` component within the connection panel or experimental section. It must include a clear, user-initiated "Connect Heart Monitor" button (a strict requirement for Web Bluetooth security).
2.  **Visual Feedback:** Include a visual pulse indicator or live BPM graph to confirm data reception.
3.  **Data Mapping UI:** Provide dropdown selectors to map the incoming BPM to a specific target MIDI CC. Include "Min BPM" and "Max BPM" input fields to allow the user to calibrate the scaling range (e.g., mapping 60 BPM -> CC 0, and 140 BPM -> CC 127).
