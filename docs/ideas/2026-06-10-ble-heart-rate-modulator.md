# 💡 Bulb [Experimental]: BLE Heart Rate Modulator

## The Concept: "Heart Rate Modulator"

The idea is to introduce a highly experimental "Heart Rate Modulator" component that connects to standard Bluetooth Low Energy (BLE) fitness trackers or chest straps. It reads the user's live heart rate (BPM) and translates it into a continuous MIDI CC stream to control the YM2149F synthesizer.

As the user's heart rate increases or decreases, parameters like the Arpeggiator Rate or Vibrato Depth will dynamically shift in real-time, creating a bio-responsive performance where the user's physical state directly drives the hardware sound.

## Hardware Parity Check

*   **Vibrato Rate (CC 2):** Explicitly supported by ARDUINO-YM2149F firmware.
*   **Arpeggiator Rate (CC 5):** Explicitly supported.
*   **Data Scaling:** Heart rate BPMs (typically 60-180) will be scaled to the 0-127 MIDI CC range to ensure strict parity with the hardware's expected input formats.

## Feasibility Study

This feature leverages modern Web APIs to connect to external hardware without requiring heavy middleware applications or drivers:

1.  **Web Bluetooth API (`navigator.bluetooth`):** This verified, zero-dependency Web API allows the browser to securely request and connect to BLE devices. We will target the standard GATT Heart Rate Service and subscribe to the Heart Rate Measurement characteristic.
2.  **Continuous Stream Generation:** As the BLE peripheral pushes new heart rate notifications (usually once per second), the application will read the DataView, extract the BPM value, scale it, and dispatch a standard MIDI CC message.
3.  **Desktop Environment:** This API is well-supported on modern desktop browsers (Chrome/Edge), making it perfectly suited for our desktop-centric hardware setup.

## Implementation Notes

1.  **UI Component:** Build a `<BLEHeartMonitor>` React component with a prominent "Connect Heart Sensor" button to trigger the browser's Bluetooth pairing dialog.
2.  **Mapping Configuration:** Provide a small dropdown or radio selection to let the user choose which hardware parameter (e.g., Vibrato Rate CC 2 or Arpeggiator Rate CC 5) is modulated by the heart rate.
3.  **Visual Feedback:** Render a pulsing visualizer that beats in sync with the received BPM, providing clear UI feedback that the bio-data stream is active and routing to the hardware.
