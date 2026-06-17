# 💡 Bulb [Experimental]: Bluetooth Heart Rate Modulator

## The Concept
The "Bluetooth Heart Rate Modulator" is an experimental feature that utilizes biometric data to drive the ARDUINO-YM2149F synthesizer. By connecting to a standard BLE (Bluetooth Low Energy) heart rate monitor, the user's live heartbeat can act as an organic, fluctuating control source for continuous sound modulation.

## Hardware Parity Check
- **Continuous Modulation:** The raw heart rate values (e.g., 60-180 BPM) will be mathematically scaled and wrapped to fit within the standard 7-bit MIDI CC range (0-127).
- **Target Parameters:** The biometric data can be mapped to supported ARDUINO-YM2149F MIDI CC parameters, such as Detune (CC 1) or Vibrato Depth (CC 3).
- **No new DSP features:** We strictly send standard MIDI CC messages for existing, supported parameters, substituting a human physiological signal for a traditional knob or slider.

## Feasibility Study
This feature relies on the native Web Bluetooth API, requiring zero heavy external dependencies:
1. **Web Bluetooth API:** `navigator.bluetooth.requestDevice()` allows the browser to discover and pair with BLE devices broadcasting the standard Heart Rate GATT service (0x180D).
2. **Data Streaming:** Once connected, the app subscribes to the Heart Rate Measurement characteristic (0x2A37). When new biometric data arrives, an event listener extracts the Beats Per Minute (BPM) value.
3. **Mapping & Transformation:** The application processes the incoming BPM. For instance, a resting heart rate could map to a low Detune value (CC 1 = ~10), while an elevated heart rate dynamically shifts the Detune upwards, making the synthesizer sound more chaotic and out-of-tune as the user's physical intensity increases.