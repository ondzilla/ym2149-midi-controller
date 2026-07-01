# 💡 Bulb [Experimental]: Wii Remote WebHID Modulator

## The Concept: "Wii Remote WebHID Modulator"

A feature that bridges two pieces of vintage technology by using a Nintendo Wii Remote to control the YM2149F synthesizer. By reading the accelerometer data from the Wii Remote via the browser, users can physically tilt and wave the controller to modulate the synthesizer's sound in real-time, creating a highly expressive and physical performance experience.

## Hardware Parity Check

*   **Parameters:** Detune (CC 1) and Vibrato Depth (CC 3)
*   **Hardware Truth:** Explicitly supported by the ARDUINO-YM2149F firmware via CC 1 (-64 to +64 range, mapped via 0-127) and CC 3 (0-127).
*   No new DSP logic or firmware changes are required.

## Feasibility Study

This experimental feature leverages the native `navigator.hid` Web API (WebHID API).
*   It provides direct browser access to legacy hardware like the Wii Remote.
*   It allows us to read raw HID byte reports containing accelerometer and button data.
*   To parse the complex raw HID byte reports into usable sensor data, an exception to the 'no external dependencies' rule is permitted for a strictly vetted, lightweight parsing library.