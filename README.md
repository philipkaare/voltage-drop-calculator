# ⌁ Voltage Drop Calculator

A small, open, fully client-side web tool for calculating **voltage drop over a
cable run**. Pick a standard conductor cross-section and material, enter the
current, length and voltage, and read off the drop in volts, the percentage of
nominal (with a pass/fail against your limit), the voltage actually delivered at
the load, and the power lost as heat.

Supports **DC**, **single-phase AC** and **three-phase AC**, in **copper** or
**aluminium**. No backend, no database, no tracking — everything runs in your
browser, and the built site is just static files you can host anywhere.

### ▶ [Live demo](https://philipkaare.github.io/voltage-drop-calculator/)

![Screenshot of the Voltage Drop Calculator](docs/screenshot.png)

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18-61dafb)
![Vite](https://img.shields.io/badge/Vite-8-646cff)

---

## Features

- **Three circuit types** — DC, single-phase AC, three-phase AC (the √3 factor
  and power factor are applied automatically; `cos φ` is disabled for DC).
- **Two conductor materials** — copper and aluminium, with the accent colour of
  the whole UI following your choice.
- **Standard cross-sections** — 1.5 → 150 mm² from a dropdown.
- **Live results** — every figure recalculates as you type, no submit button.
- **Pass / fail** — flags the drop against a configurable limit (default 3 %).
- **Four read-outs** — voltage drop (V), % of nominal, voltage at the load, and
  I²R power loss (W).
- **Copy results** — one click copies a tidy plain-text summary to the clipboard.
- **Responsive** — works on a phone in the field.

## Getting started

You'll need [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone https://github.com/philipkaare/voltage-drop-calculator.git
cd voltage-drop-calculator
npm install
npm run dev
```

Then open the URL Vite prints (usually <http://localhost:5173/>).

### Available scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the local dev server with hot-reload. |
| `npm test` | Run the calculation unit tests (Vitest). |
| `npm run build` | Produce a static production build in `dist/`. |
| `npm run preview` | Serve the built `dist/` locally to check it. |

### Deploying

`npm run build` outputs plain static files to `dist/` — host them on GitHub
Pages, Netlify, Vercel, Cloudflare Pages, an S3 bucket, or a USB stick. There is
no server to run.

## How it works

### Using the tool

1. Choose the **circuit type** and **conductor material**.
2. Pick the **cross-section** and enter the **current**, the **one-way cable
   length**, and the **nominal voltage** (handy 12 / 24 / 230 / 400 V presets are
   provided).
3. For AC, set the **power factor** (`cos φ`); adjust the **drop limit %** if you
   want a threshold other than 3 %.
4. Read the results — they update live, and **Copy results** puts a text summary
   on your clipboard.

### The math

Conductor resistance per metre is `Rm = ρ / A`, where `ρ` is the resistivity of
the material and `A` is the cross-section in mm²:

| Material | ρ (Ω·mm²/m at ~20 °C) |
|----------|-----------------------|
| Copper | 0.0175 |
| Aluminium | 0.0282 |

Voltage drop and power loss per circuit type (`I` = current, `L` = one-way
length, `cos φ` = power factor, 1 for DC):

| Circuit | Voltage drop | Power loss |
|---------|--------------|------------|
| DC / 1-phase AC | `2 · I · L · Rm · cosφ` | `I² · 2·L·Rm` |
| 3-phase AC | `√3 · I · L · Rm · cosφ` | `3 · I² · L·Rm` |

`L` is the **one-way** run length; the factor of 2 on DC/1-phase accounts for the
return conductor. The other read-outs follow:

- **% drop** = `Vdrop / Vnom × 100`, compared against your limit for pass/fail.
- **Voltage at load** = `Vnom − Vdrop`.

### Project structure

```
src/
├── calc.js              Pure calculation core — no UI, fully unit-tested
├── calc.test.js         Vitest cases for each circuit type and the limit
├── App.jsx              Form state and live results
├── components/
│   ├── Field.jsx        Labelled inputs, numeric field, segmented toggle
│   └── ResultCard.jsx   A single read-out tile
└── styles.css           Theme (CSS variables, material-driven accent)
```

All the physics lives in `src/calc.js` as a single pure `voltageDrop()`
function, kept separate from React so it can be tested and reused on its own.

> ⚠️ **Accuracy & limitations.** AC is fully calculated — the √3 factor and the
> power factor `cos φ` are applied, so AC and DC give different results. What the
> tool simplifies is the **conductor model**: the cable is represented by its
> **resistance** only (`ρ / A`), and its inductive **reactance** is ignored.
> That's the standard approximation and it's accurate for the cross-sections here
> (≤ 150 mm²) on typical runs, where reactance is a minor contributor; it gets
> less accurate for very large conductors or long runs. The tool also does not
> model temperature rise or ampacity / grouping derating. Always verify against
> the cable datasheet and your local wiring regulations before installation.

## Contributing

Issues and pull requests are welcome. Please keep the calculation logic in
`src/calc.js` covered by tests in `src/calc.test.js`, and run `npm test` before
opening a PR.

## License

[MIT](LICENSE) — free to use, modify and distribute.
