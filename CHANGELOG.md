# Changelog

## 0.1.0

Initial release.

- Flag-driven path: toggling a flag changes lane, speed, gravity, or obstacle density mid-run
- Deterministic seeded runs with replay and run history
- Flag state machine with presets, cooldowns, and visual state changes
- Score/risk model tied to active flags, not just distance
- Keyboard/touch controls plus accessibility-friendly flag readouts
- Local-only persistence via localStorage and exportable run JSON
- Pure TypeScript core (no DOM) with a plugin entry point (`createPlugin()`)
- Reduced-motion mode and `prefers-reduced-motion` support
