# DAEDORYX Event Presenter Guide

Open `present.html` from a hosted preview or local HTTP server. Eleven slides are available:
1. The vision
2. Enterprise AI problem
3. Agentic operating architecture
4. Sovereignty principle
5. Live executive scenario model
6. CEO/CFO/CIO/CTO/CISO perspectives
7. Enterprise security: coordination of risk and authorized response
8. Agent security: non-human identities, tools, data and execution boundaries
9. Five conceptual governance stages
10. Enterprise/Appliance/Hybrid/Cloud deployment propositions
11. Closing call to action

## Controls
- Left/right arrows or Page Up/Page Down: move between slides.
- Space: next slide (unless focus is on a link, button, or editable control).
- Home / End: first / last slide.
- F: toggle browser fullscreen, where supported.
- P: browser print (which can save the deck as PDF).
- Use sliders on slide 5 to modify live scenario outputs; slide 6 mirrors them.
- The arrow buttons support pointer and keyboard interaction.
- Optional deep link: `present.html#slide-5`.

## Presenter script
- Start with the control-plane story, not unsupported platform performance.
- Ask the audience to supply realistic workload and cost assumptions.
- Change sliders in real time.
- Explain that returned hours represent potential capacity, not realized savings.
- Explain both domains: enterprise cyber defense and securing the agents that operate company resources. The example threat explorer on the landing describes hypothetical controls, not live response. Use the governance slide to distinguish authorization from recommendations.
- State which deployment features are proposals pending technical validation.
- Direct leads to a human-operated intake workflow; no website lead endpoint is currently configured.

## Event readiness checklist
- Check site in target browser and venue resolution.
- Verify sliders, fullscreen, next/previous buttons, and keyboard.
- Test offline by serving this directory from a laptop (fonts will fall back to installed fonts if unavailable).
- Test print/PDF as a fallback.
- Keep a controlled, approved prospect contact channel outside the prototype until the lead intake backend is integrated.

## Offline, single-file build
Run `node scripts/build-offline.mjs` (or download `daedoryx-event-offline` from the latest successful PR workflow). Extract the package and open `offline/daedoryx-presentation-offline.html` directly; the script and styles are bundled into the HTML, so no HTTP server or internet connection is required. Keep the accompanying files together for navigation and favicon assets.
