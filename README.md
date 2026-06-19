# Voltage Drop Calculator

A small, open, fully client-side tool for calculating voltage drop over a cable
run. Pick a standard conductor cross-section and material, enter current, length
and voltage, and get the drop in volts, the % of nominal (with a pass/fail
against your limit), the voltage delivered at the load, and the power lost as
heat. Supports **DC**, **single-phase AC** and **three-phase AC**.

No backend, no database, no tracking — everything runs in the browser.

## Run locally

```bash
npm install
npm run dev      # start the dev server
npm test         # run the calculation unit tests
npm run build    # produce static files in dist/
```

The contents of `dist/` are static and can be hosted anywhere (GitHub Pages,
Netlify, an S3 bucket, a USB stick).

## The math

Conductor resistance per metre: `Rm = ρ / A`
(ρ = 0.0175 Ω·mm²/m copper, 0.0282 Ω·mm²/m aluminium, at ~20 °C).

| Circuit | Voltage drop | Power loss |
|---------|--------------|------------|
| DC / 1-phase AC | `2 · I · L · Rm · cosφ` | `I² · 2·L·Rm` |
| 3-phase AC | `√3 · I · L · Rm · cosφ` | `3 · I² · L·Rm` |

`L` is the **one-way** run length; the factor of 2 accounts for the return
conductor. `cosφ` is the power factor (1 for DC).

### Limitations

This uses DC conductor resistance only. It does **not** model conductor
reactance, temperature rise, or ampacity/grouping derating. Always verify
against the cable datasheet and your local wiring regulations before
installation.

## License

MIT — see [LICENSE](LICENSE).
