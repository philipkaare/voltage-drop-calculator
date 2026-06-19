import { describe, it, expect } from 'vitest'
import { voltageDrop, RESISTIVITY } from './calc.js'

// Helper for hand-worked expectations.
const rm = (rho, area) => rho / area

describe('voltageDrop', () => {
  it('computes DC two-wire drop and loss', () => {
    // Copper 4mm^2, 16A, 25m, 24V DC.
    const r = voltageDrop({
      circuit: 'dc',
      material: 'copper',
      area: 4,
      current: 16,
      length: 25,
      voltage: 24,
    })
    const expected = 2 * 16 * 25 * rm(RESISTIVITY.copper, 4)
    expect(r.vdrop).toBeCloseTo(expected, 6)
    expect(r.vLoad).toBeCloseTo(24 - expected, 6)
    expect(r.powerLoss).toBeCloseTo(16 * 16 * (2 * 25 * rm(RESISTIVITY.copper, 4)), 6)
  })

  it('applies power factor for single-phase AC', () => {
    const r = voltageDrop({
      circuit: 'ac1',
      material: 'copper',
      area: 2.5,
      current: 10,
      length: 30,
      voltage: 230,
      powerFactor: 0.8,
    })
    const expected = 2 * 10 * 30 * rm(RESISTIVITY.copper, 2.5) * 0.8
    expect(r.vdrop).toBeCloseTo(expected, 6)
  })

  it('uses sqrt(3) factor for three-phase AC', () => {
    const r = voltageDrop({
      circuit: 'ac3',
      material: 'aluminium',
      area: 16,
      current: 40,
      length: 100,
      voltage: 400,
      powerFactor: 1,
    })
    const expected = Math.sqrt(3) * 40 * 100 * rm(RESISTIVITY.aluminium, 16)
    expect(r.vdrop).toBeCloseTo(expected, 6)
    expect(r.powerLoss).toBeCloseTo(3 * 40 * 40 * 100 * rm(RESISTIVITY.aluminium, 16), 6)
  })

  it('ignores power factor for DC even if supplied', () => {
    const withPf = voltageDrop({
      circuit: 'dc',
      material: 'copper',
      area: 6,
      current: 20,
      length: 10,
      voltage: 12,
      powerFactor: 0.5,
    })
    const withoutPf = voltageDrop({
      circuit: 'dc',
      material: 'copper',
      area: 6,
      current: 20,
      length: 10,
      voltage: 12,
    })
    expect(withPf.vdrop).toBeCloseTo(withoutPf.vdrop, 9)
  })

  it('flags pass/fail at the limit boundary', () => {
    // Construct a case near the 3% boundary.
    const base = {
      circuit: 'ac1',
      material: 'copper',
      area: 1.5,
      current: 10,
      length: 30,
      voltage: 230,
    }
    const r = voltageDrop(base)
    expect(r.pass).toBe(r.percent <= 3)
    // Loosening the limit must pass; tightening to 0 must fail.
    expect(voltageDrop({ ...base, limitPercent: 100 }).pass).toBe(true)
    expect(voltageDrop({ ...base, limitPercent: 0 }).pass).toBe(false)
  })

  it('throws on invalid cross-section', () => {
    expect(() =>
      voltageDrop({ circuit: 'dc', material: 'copper', area: 0, current: 1, length: 1, voltage: 12 }),
    ).toThrow()
  })
})
