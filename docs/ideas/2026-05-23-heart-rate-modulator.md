# 💡 Idea Proposal: Heart Rate Modulator (Experimental)

## 🎯 The Vision
Leverage the Web Bluetooth API (`navigator.bluetooth`) to create a "Heart Rate Modulator" feature. By connecting to standard BLE heart rate monitors, we can analyze the user's live biometric data (BPM) and map it to specific YM2149F hardware parameters. This enables the performer's physiological state to directly influence the vintage sound chip, turning their body into an organic LFO.

## 🧠 Why It Matters
This embodies the "Experimental Lab" philosophy perfectly. It transforms standard desktop interaction into a deeply personal, living performance. As a performer's energy increases (e.g., during an intense live set), the synth responds accordingly. A higher heart rate could drive faster Vibrato Rate or more intense Detune, making the hardware's output a direct reflection of the artist's physical state.

## 🎛️ Hardware Validation
This feature will output standard CC values mapping precisely to the existing ARDUINO-YM2149F firmware parameters.
We will map the incoming Heart Rate (BPM) to:
- **CC 2:** Vibrato Rate (scaled from a standard resting/active BPM range to 0-127)
- **CC 1:** Detune (+-64, where higher BPM creates more instability)

This ensures strict hardware parity.

## 🛠️ Proposed Implementation
1. **Bluetooth Connection:** Use `navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] })`.
2. **Data Polling:** Connect to the GATT server, retrieve the Heart Rate Measurement characteristic, and add an event listener for `characteristicvaluechanged` to parse the BPM byte.
3. **Parameter Mapping:** Scale the incoming BPM (e.g., 60-150 BPM) to the 0-127 MIDI CC range.
4. **Data Transmission:** Send continuous or stepped updates via `midiService.sendCC` (Channel 1) to modify the YM2149F parameters.
5. **UI Component:** Create a new "Biometric Lab" control panel. It will feature a prominent "Connect Heart Rate Monitor" button, a live BPM visualizer, and routing toggles to assign the biometric LFO to specific CC parameters.

## 🔬 Feasibility Study
This is feasible and lightweight, requiring zero external dependencies.
- **Web Bluetooth API**: Provides native, direct access to standard BLE services like `heart_rate`. It works on modern Chromium-based desktop browsers without needing separate driver installations or complex WebSocket server bridges.
- **Data Rate**: Heart rate monitors typically broadcast updates at 1 Hz (once per second). This extremely low frequency ensures we will absolutely not flood the MIDI buffer or overwhelm the Arduino serial connection, while still providing meaningful, slowly-evolving macro-modulation for the synthesizer.
