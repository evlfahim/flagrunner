# FlagRunner

> A browser runner where every feature flag is a live mechanic that reshapes the track, obstacles, and score instead of sitting as decoration.

Task: FlagRunner: browser runner where feature flags toggle paths; better than generic runners by making flags the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Sfedfcv/redesigned-pancake: docs-first repo with little gameplay/runtime focus
- generic endless runners: flags are settings, not the core verb
- flag-toggle demos: no deterministic replay or testable core

## Features
- Flag-driven path: toggling a flag changes lane, speed, gravity, or obstacle pattern mid-run
- Deterministic seeded runs with replay and run history
- Flag state machine with presets, cooldowns, and visual state changes
- Score/risk model tied to active flags, not just distance
- Keyboard/touch controls plus accessibility-friendly flag readouts
- Local-only persistence via localStorage and exportable run JSON
- Plugin API: core engine is pure TypeScript with no DOM dependency

## Stack
TypeScript + Vite + Canvas/DOM, Vitest for tests, no paid services

## Becoming a plugin
Keep src/core pure (flags, runner state, physics, scoring) with zero DOM/canvas imports; expose createGame(config), step(state, input), toggleFlag(state, flagId), and serialize/deserialize. UI and tests consume the same core; a plugin wrapper can mount the core into another page, game engine, or Sentry workshop tool by importing the core and supplying a renderer.

## Steps
- [x] 1. Initialize Vite + TypeScript project and add Vitest
- [x] 2. Add src/core with flag types, seeded RNG, and runner state
- [x] 3. Write failing tests for flag toggling changing path/speed
- [x] 4. Implement flag-driven path/obstacle logic until tests pass
- [x] 5. Add deterministic seeded run and replay serialization
- [x] 6. Build canvas runner UI consuming only src/core
- [x] 7. Add keyboard/touch controls and flag HUD
- [x] 8. Add score/risk model and run history in localStorage
- [x] 9. Add export/import of run JSON
- [x] 10. Add accessibility flag readouts and reduced-motion mode
- [x] 11. Add plugin entry point and smoke test for external import
- [x] 12. Run full test suite and production build
- [x] 13. Write README with run instructions and plugin-wrapping guide
- [x] 14. Build a dist entry (or add .js extensions/exports map) so plain Node/type-stripping consumers can import the plugin
- [x] 15. Stop re-rendering HUD/flags/history every frame; update only on state change and preserve focus
- [x] 16. Remove the extra 16ms step in doInput or make rAF the single time source
- [x] 17. Make replay input collection incremental and use a sequential seeded RNG stream instead of time-derived hashing
