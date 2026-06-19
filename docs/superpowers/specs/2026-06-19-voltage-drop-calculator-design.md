# Cable Voltage Drop Calculator — Design

Date: 2026-06-19

## Purpose

A small, open, client-side web tool to calculate voltage drop over a cable run
given the cable cross-section, conductor material, current, length, and circuit
type. No backend, no database — deployable as static files.

## Scope

- Single-page React app (Vite + React).
- Pure-function calculation core, unit tested.
- Live results: recalculates on every input change.
- Responsive (usable on a phone in the field).
- MIT licensed, no auth, no tracking ("completely open").

Out of scope (explicitly): conductor reactance, temperature derating,
bundling/grouping derating, current-carrying-capacity (ampacity) checks. The
tool uses DC resistance only — the standard simplified approach — and states
this limitation in the UI.

## Inputs

| Input | Type | Notes |
|-------|------|-------|
| Circuit type | DC / 1-phase AC / 3-phase AC | toggle |
| Conductor material | Copper / Aluminium | sets resistivity |
| Cross-section | dropdown | 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150 mm² |
| Current | number (A) | |
| Cable length | number (m) | one-way run distance |
| Nominal voltage | number (V) | presets 12, 24, 230, 400 |
| Power factor (cos φ) | number 0–1 | AC only; default 1.0 |
| Drop limit | number (%) | for pass/fail; default 3% |

## Calculation

Resistivity ρ (Ω·mm²/m): Copper = 0.0175, Aluminium = 0.0282.

Resistance per metre of one conductor: `Rm = ρ / A`.

Voltage drop:
- DC and 1-phase AC: `Vdrop = 2 · I · L · Rm · cosφ` (cosφ = 1 for DC)
- 3-phase AC: `Vdrop = √3 · I · L · Rm · cosφ`

Outputs:
- **Vdrop (V)**
- **% drop** = `Vdrop / Vnom · 100`, with **pass/fail** vs the drop limit
- **Voltage at load end** = `Vnom − Vdrop`
- **Power loss (W)**:
  - DC / 1-phase: `I² · (2 · L · Rm)`
  - 3-phase: `3 · I² · (L · Rm)`

## Architecture

- `src/calc.js` — pure module: resistivity table, cross-section list, and
  `voltageDrop(inputs)` returning `{ vdrop, percent, pass, vLoad, powerLoss }`.
  No React, fully unit-testable.
- `src/App.jsx` — form state and live results; calls `voltageDrop`.
- Presentational components: an input row component and a result card component.
- `src/calc.test.js` — Vitest tests against hand-worked examples (one per
  circuit type, plus a pass/fail boundary case).

## Tooling

- Vite + React (JavaScript).
- Vitest for the calculation tests.
- MIT LICENSE file.

## Success criteria

- Correct numbers for hand-verified examples across all three circuit types.
- Results update live with no page reload.
- Runs entirely client-side; `npm run build` produces deployable static files.
- Tests pass.
