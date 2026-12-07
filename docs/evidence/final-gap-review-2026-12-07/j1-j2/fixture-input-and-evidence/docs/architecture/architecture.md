# Signal Room architecture
Synthetic fixture owner input, not a live architecture-review result.

## Layers and modules
- Foundation/Core: ordinary Web scripts; rules.js exposes a pure awardScore function; index.html owns the input hit set, fixed-step update, state assignment and reset.
- Feature: proposed room and enemies use scoring output; no enemy implementation exists yet.
- Presentation: canvas HUD reads state; planned Welcome dialogue branches on score without mutating it.

## Data flow and boundaries
Input -> consumed per-step boolean -> pure awardScore -> state.score -> HUD/dialogue. Prototype and main project do not import one another. Main src is a test fixture copy with explicit integration provenance.

## Decisions and requirements
ADR-0001 Accepted governs scoring and input/reset boundaries. ADR-0002 Proposed governs the future enemy content. The Proposed decision must not be treated as accepted for stories. Registry IDs are in tr-registry.yaml.
