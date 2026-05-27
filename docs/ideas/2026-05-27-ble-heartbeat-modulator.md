# 💡 Bulb [Experimental]: BLE Heartbeat Modulator

## The Concept

The "BLE Heartbeat Modulator" is an experimental desktop-centric feature that allows users to modulate vintage sound parameters using their physiological data, specifically their heart rate, by connecting a standard Bluetooth Low Energy (BLE) heart rate monitor directly to the web application.

Instead of manually controlling a slider or an XY pad, the user's heartbeat dictates the modulation. As the heart rate increases or decreases, a continuous stream of MIDI CC data is generated, making the hardware synthesizer breathe and react organically to the performer's physical state.

## Hardware Parity Check

*   **Continuous Modulation:** The heart rate data (typically measured in Beats Per Minute) will be mathematically scaled and mapped to fit within the standard 7-bit MIDI CC range (0-127). For example, a heart rate range of 60-180 BPM could be mapped to MIDI values 0-127.
*   **Target Parameters:** The generated MIDI CCs can be mapped to any of the 12 supported ARDUINO-YM2149F MIDI CC parameters, such as CC 4 (Vibrato Speed), CC 1 (Detune), or CC 2 (Noise Frequency).
*   **No new DSP features:** We are strictly sending standard MIDI CC messages for existing, supported parameters, utilizing a novel, bio-reactive input method.

## Feasibility Study

This feature relies on the standard Web Bluetooth API, a verified zero-dependency Web API suitable for experimental desktop features:

1.  **Web Bluetooth API:**
    *   `navigator.bluetooth.requestDevice()` allows the application to prompt the user to connect a nearby BLE device offering the Heart Rate service (`heart_rate`).
    *   Once connected, the application can connect to the GATT server and get the Heart Rate Measurement characteristic.
2.  **Continuous Data Stream:**
    *   The application can subscribe to notifications from the Heart Rate Measurement characteristic using `startNotifications()`.
    *   Every time the heart rate monitor sends a new reading, the `characteristicvaluechanged` event fires, providing a continuous stream of heart rate values without polling.
3.  **Scaling and Mapping:**
    *   The BPM values extracted from the characteristic data are mapped to the 0-127 MIDI range.
    *   Given that heart rate changes gradually, we can apply optional smoothing (e.g., a simple moving average) before sending the MIDI CC values to prevent abrupt jumps in modulation.
4.  **Desktop Suitability:** This interaction fits within the constraints for experimental features on desktop environments. While it connects to an external sensor, it does not rely on mobile-specific device orientation sensors and operates seamlessly within a desktop browser context connected to physical MIDI hardware.

## Implementation Notes

1.  **UI Component:** Create a `<BioModulatorPanel>` component. It should include a button to initiate the Bluetooth connection and visualize the incoming heart rate data.
2.  **Connection Flow:**
    *   User clicks "Connect Heart Rate Monitor" to trigger `navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] })`.
    *   After the user selects a device, establish the GATT connection and start characteristic notifications.
3.  **Data Mapping Settings:** Provide UI selectors to define the BPM range (Min/Max) and map it to specific supported MIDI CCs.
4.  **Visual Feedback:** Display a visual indicator (like a pulsing heart icon or an ECG-style line graph) that animates based on the incoming BPM data to confirm the connection and visualize the modulation signal.
