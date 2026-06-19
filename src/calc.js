// Pure voltage-drop calculation core. No framework dependencies.

// Resistivity rho in ohm * mm^2 / m at ~20°C.
export const RESISTIVITY = {
  copper: 0.0175,
  aluminium: 0.0282,
}

export const MATERIALS = [
  { id: 'copper', label: 'Copper' },
  { id: 'aluminium', label: 'Aluminium' },
]

// Standard conductor cross-sections in mm^2.
export const CROSS_SECTIONS = [
  1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150,
]

export const CIRCUIT_TYPES = [
  { id: 'dc', label: 'DC', usesPowerFactor: false },
  { id: 'ac1', label: '1-phase AC', usesPowerFactor: true },
  { id: 'ac3', label: '3-phase AC', usesPowerFactor: true },
]

const SQRT3 = Math.sqrt(3)

/**
 * Calculate voltage drop for a cable run.
 *
 * @param {object} input
 * @param {'dc'|'ac1'|'ac3'} input.circuit  Circuit type.
 * @param {'copper'|'aluminium'} input.material  Conductor material.
 * @param {number} input.area     Cross-section in mm^2.
 * @param {number} input.current  Load current in A.
 * @param {number} input.length   One-way cable run length in m.
 * @param {number} input.voltage  Nominal system voltage in V.
 * @param {number} [input.powerFactor=1]  cos(phi), AC only.
 * @param {number} [input.limitPercent=3] Allowed drop in percent.
 * @returns {{
 *   resistancePerMeter: number,
 *   vdrop: number,
 *   percent: number,
 *   vLoad: number,
 *   powerLoss: number,
 *   pass: boolean
 * }}
 */
export function voltageDrop({
  circuit,
  material,
  area,
  current,
  length,
  voltage,
  powerFactor = 1,
  limitPercent = 3,
}) {
  const rho = RESISTIVITY[material]
  if (rho === undefined) throw new Error(`Unknown material: ${material}`)
  if (!(area > 0)) throw new Error('Cross-section must be > 0')

  // Resistance of one conductor per metre.
  const rm = rho / area

  const cfg = CIRCUIT_TYPES.find((c) => c.id === circuit)
  if (!cfg) throw new Error(`Unknown circuit type: ${circuit}`)
  const pf = cfg.usesPowerFactor ? powerFactor : 1

  let vdrop
  let powerLoss
  if (circuit === 'ac3') {
    // Three-phase: line-to-line drop uses sqrt(3); loss across 3 conductors.
    vdrop = SQRT3 * current * length * rm * pf
    powerLoss = 3 * current * current * length * rm
  } else {
    // DC and single-phase: current flows out and back (2 conductors).
    vdrop = 2 * current * length * rm * pf
    powerLoss = current * current * (2 * length * rm)
  }

  const percent = voltage > 0 ? (vdrop / voltage) * 100 : 0
  const vLoad = voltage - vdrop
  const pass = percent <= limitPercent

  return {
    resistancePerMeter: rm,
    vdrop,
    percent,
    vLoad,
    powerLoss,
    pass,
  }
}
