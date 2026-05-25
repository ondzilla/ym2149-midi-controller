## 2025-05-01 - [Drum Pad Empty States]
**Learning:** Found a grid of drum pads where many pads were not mapped to any note, but still looked and acted like interactive buttons. Adding a `disabled` state with reduced opacity and a `not-allowed` cursor clearly communicates their unmapped status to the user.
**Action:** Always visually differentiate functional interactive elements from empty/unmapped placeholders in grid layouts.

## 2025-05-02 - [Icon Button Tooltips]
**Learning:** Icon-only buttons in the TopBar (Settings, Panic) had `aria-label`s for screen readers but lacked native tooltips (`title` attributes). Sighted users need tooltips to understand abstract icons, such as the power icon which specifically acts as "All Notes Off (Panic)".
**Action:** Always add `title` attributes to icon-only buttons so sighted users receive contextual help on hover.

## 2025-05-03 - [Accessible Custom Toggles and Labels]
**Learning:** Found custom toggle buttons lacking state announcement (e.g., in `SettingToggle` and Arp Mode) and custom labels that weren't programmatically linked to their hidden inputs. Adding `aria-pressed={state}` makes custom toggle buttons accessible to screen readers, and explicitly linking custom `<label>`s to inputs using `htmlFor` and `id` ensures proper accessibility association even when native labels aren't used.
**Action:** Always use `aria-pressed` for custom toggle button states and ensure all `<label>` elements are programmatically linked to their corresponding form controls using `htmlFor` and `id`.
## 2024-05-04 - Semantic Linkage for Visually Hidden Inputs
**Learning:** When using modern CSS to visually hide native interactive inputs (`opacity-0`) while presenting custom UI alongside them, screen readers may lose the semantic connection between the custom visual label and the input if it relies solely on DOM order.
**Action:** Always wrap custom visual labels in a `<label>` element and programmatically link them to the hidden native `<input>` or `<select>` using matching `htmlFor` and `id` attributes to guarantee robust screen reader support and hit-area expansion.
## 2025-05-05 - Visual Envelope Focus Feedback
**Learning:** For custom UI components that rely on visually hidden inputs (like `opacity-0` or `sr-only` native `<input type="range">`) overlaid on top of a graphical representation (like an SVG), keyboard users lose track of focus. We mapped the `onFocus` and `onBlur` states of these hidden inputs to update a React state (`focusedNode`), which we then used to apply a visible outline (`stroke-white stroke-2`) to the corresponding SVG node representing the data point.
**Action:** Always ensure that when using visually hidden native inputs to capture interactions for custom graphics, their focus state is programmatically tied to a visible indicator on the graphic itself.
## 2024-05-06 - [Semantic Linkage for Hidden Inputs via useId]
**Learning:** For custom slider controls where the visual UI labels (like "ATTACK", "DETUNE") were purely presentational (`<div>` or `<span>`), users could not click the label to focus the hidden input. Using `React.useId()` to generate a unique ID and mapping it via `<label htmlFor={id}>` to the `<input type="range" id={id}>` drastically improves hit-area and proper screen reader context mapping without changing the visual design.
**Action:** Always link custom labels to their hidden interactive elements using `React.useId()` and `htmlFor` to expand click targets and improve accessibility.
## 2025-05-07 - [Screen Reader Ligature Icons]
**Learning:** Ligature-based icon fonts (like Material Symbols, e.g. `<span className="material-symbols-outlined">menu_book</span>`) present a major accessibility issue for screen readers. By default, a screen reader will announce the raw ligature text ("menu book") which can be confusing or redundant, especially if it's already accompanied by a visible label.
**Action:** Always add `aria-hidden="true"` to ligature-based icon font elements (e.g. `<span className="material-symbols-outlined" aria-hidden="true">...</span>`). If the icon is the *only* content of an interactive element, ensure the parent `<button>` or `<a>` has an appropriate `aria-label`.
## 2026-05-09 - [Accessible Custom Toggles and Ligature Icons]
**Learning:** Ligature-based icon fonts (like `material-symbols-outlined`) when combined with custom toggle buttons (`aria-pressed`) can result in redundant screen reader announcements or a failure to announce the custom toggle state if the ligature text is interpreted as the button content.
**Action:** Always wrap ligature text in a child `<span aria-hidden="true">`, and explicitly place `aria-pressed` on custom `<button>` toggles to ensure their active/inactive state is parsed independently of visual icons.
## 2026-05-13 - [Screen Reader Announcement for Dynamic Connection Status]
**Learning:** For dynamic hardware statuses (like MIDI Connection or Gamepad Connection) that change asynchronously outside user interaction, sighted users can immediately see the color change but screen reader users are left unaware until they manually re-navigate to the element.
**Action:** Always add `role="status"` and `aria-live="polite"` to text elements displaying dynamic connection or hardware states so screen readers announce these changes dynamically without interrupting the user.
## 2025-05-15 - [Experimental Components Focus Visibility]
**Learning:** Buttons inside floating or experimental components (like ThereminCam, VoiceController, MidiPaint) often lack visible focus states. Because these components are typically added later or sit outside the main document flow visually, they are easily missed during keyboard accessibility testing. Without `focus-visible` styles, keyboard users cannot navigate these toggles and controls.
**Action:** Always ensure that every button within experimental or overlay components receives `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high` explicitly, to guarantee keyboard accessibility is maintained across the entire application interface.
## 2026-05-15 - [Component Layout Hierarchy]
**Learning:** In a modular dashboard, placing high-interaction UI components (like the Expression Pad) higher up in the grid ensures that any state changes affecting other components remain visible to the user.
**Action:** Prioritize the spatial placement of primary modulation controls above the modules they influence.
## 2025-05-16 - [Sequencer Playhead Visibility]
**Learning:** Hiding the playhead indicator (`ring-white`) completely when a transport sequencer is paused removes context for sighted users regarding where playback stopped or where it will resume.
**Action:** Always ensure visual position indicators remain visible (e.g., using a semi-transparent state like `ring-white/50`) when the transport is paused.

## 2025-05-16 - [Sequencer Step Toggle Accessibility]
**Learning:** Grid-based sequencer step toggles functioning as switches must explicitly communicate their active state to screen readers.
**Action:** Always add `aria-pressed={isActive}` to step toggle buttons to accurately communicate their on/off state.
