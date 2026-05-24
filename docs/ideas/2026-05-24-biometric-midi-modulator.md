# 💡 Bulb [Experimental]: Biometric MIDI Modulator

## The Concept

The **Biometric MIDI Modulator** transforms human physiological data into expressive synthesis control. By leveraging the modern Web Bluetooth API (`navigator.bluetooth`), the application can wirelessly connect to standard Bluetooth Low Energy (BLE) Heart Rate Monitors (e.g., chest straps or smartwatches). The continuous stream of heart rate (BPM) and Heart Rate Variability (HRV) data is then mapped to the ARDUINO-YM2149F's MIDI CC parameters.

For instance, a rising heart rate could increase the Noise Frequency (CC 3), while heart rate variability could introduce organic fluctuations into the Envelope Frequency (CC 4) or Vibrato Depth (CC 3 for vibrato amount if used differently). This creates a visceral, deeply personal performance where the synthesizer responds organically to the performer's physical state.

## Why it fits the Experimental Lab

1. **Juxtaposition of Eras**: Bridging 1980s PSG (Programmable Sound Generator) technology with 2026 wireless biometric wearable sensors.
2. **Zero-Dependency Modern Web API**: It utilizes native browser capabilities without the need for external bridging software or heavy local processing libraries.
3. **Visceral Performance**: Pushes the boundary of what it means to "play" an instrument by shifting control from deliberate physical action to involuntary physiological response.

## Feasibility Study

**Required Web API:** Web Bluetooth API (`navigator.bluetooth`)

The Web Bluetooth API is a standard feature in modern browsers (primarily Chromium-based) that allows websites to securely connect to and communicate with nearby Bluetooth Low Energy devices.

*   **Access:** It requires a user gesture (e.g., clicking a "Connect Sensor" button) to trigger the `navigator.bluetooth.requestDevice()` prompt, which is standard for web security.
*   **Data Standard:** Heart Rate Monitors universally implement the GATT "Heart Rate" service (`0x180D`) and the "Heart Rate Measurement" characteristic (`0x2A37`). This means a single, straightforward implementation will work out-of-the-box with almost any standard BLE heart rate strap (like a Polar H10 or Wahoo TICKR).
*   **Continuous Stream:** The API supports notifications (`characteristic.startNotifications()`), allowing the browser to receive an asynchronous, event-driven stream of heart rate data (typically 1 update per second or faster), which is ideal for smooth mapping to MIDI.
*   **Zero Dependencies:** Parsing the GATT characteristic byte buffer requires only standard JavaScript `DataView` operations, completely eliminating the need for external parsing libraries.

## Implementation Plan

1.  **Sensor Connection UI:**
    *   Add a new panel in the "Experimental" tab: "Biometric Control".
    *   Include a "Connect Heart Rate Monitor" button.
    *   Display the active BPM when connected.
2.  **Web Bluetooth Integration:**
    *   Implement `navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] })`.
    *   Connect to the GATT server, retrieve the `heart_rate` service, and get the `heart_rate_measurement` characteristic.
    *   Subscribe to the `characteristicvaluechanged` event to continuously parse the BPM from the resulting `DataView`.
3.  **Data Mapping:**
    *   Provide a UI to set a "resting" BPM (e.g., 60) and a "max" BPM (e.g., 180).
    *   Map the incoming BPM value to a 0-127 MIDI range based on these thresholds.
    *   Provide dropdowns to assign this 0-127 value to specific YM2149F MIDI CC parameters, such as:
        *   **CC 1 (Detune):** Heartbeat introduces subtle pitch instability.
        *   **CC 3 (Noise Freq):** Increased heart rate opens up the noise filter for a harsher sound.
        *   **CC 4 (Envelope Freq):** Maps the speed of the hardware envelope directly to the pulse.
4.  **Hardware Truth:**
    *   The generated MIDI messages will strictly adhere to the documented YM2149F CC map, ensuring full hardware compatibility.
    *   The system will only transmit standard 3-byte MIDI Control Change messages.