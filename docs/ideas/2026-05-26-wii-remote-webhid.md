# 💡 Bulb [Experimental]: Wii Remote WebHID Controller

## The Concept: "Wii Remote WebHID Controller"
The idea is to use the native WebHID API to connect a legacy Nintendo Wii Remote (Wiimote) directly to the web browser to play the ARDUINO-YM2149F. By reading the Wiimote's accelerometer data, users can physically tilt and swing the controller to modulate vintage synth parameters like Detune and Pitch Bend. The D-Pad and physical buttons can be mapped to trigger specific Note On/Off messages or switch channels.

This perfectly embodies the "Experimental Lab" philosophy: bridging the gap between nostalgic 2000s game hardware, 1980s sound chips, and modern 2026 web capabilities.

## Hardware Parity Check
*   **X/Y/Z Accelerometer:** Mapped to CC 1 (Detune) and Pitch Bend. Both are standard, supported parameters on the ARDUINO-YM2149F firmware.
*   **Buttons (A, B, D-Pad):** Mapped to standard Note On/Off messages.
*   **No new DSP features:** We are only sending standard MIDI data derived from the motion sensor.

## Feasibility Study
This feature leverages the `navigator.hid` API (WebHID API), which allows direct communication with HID devices.
*   The Wiimote is a standard HID device, but it sends complex raw byte reports rather than standard gamepad events.
*   **Exception Clause:** As permitted by our experimental guidelines, we will use a strictly vetted, lightweight parsing library solely to translate the complex raw HID byte reports into usable sensor data (accelerometer arrays and button states).
*   We will use a `requestAnimationFrame` loop or the HID `inputreport` event to continuously poll the parsed sensor data and dispatch MIDI messages.

## Implementation Notes
1.  **Connection UI:** Add a "Connect Wiimote" button that triggers `navigator.hid.requestDevice({ filters: [{ /* Nintendo Vendor ID */ }] })`.
2.  **Data Parsing:** Implement the lightweight HID parsing logic to extract the X/Y/Z acceleration values.
3.  **Data Mapping:** Map the raw accelerometer values to the 0-127 MIDI CC range. Ensure we apply proper smoothing to prevent jitter.
4.  **Integration:** Route the mapped values to the active MIDI channel via the standard MIDI routing mechanisms.
