import {
  RoomArea, QuotationForm, CostSummary, CostLineItem,
  STYLE_SURCHARGE, SPECIAL_OPTION_COST,
} from './types'

// ── Per-area paintable sqft ──────────────────────────────────────────────────

export function calcAreaSqft(area: RoomArea): number {

  const {
    length,
    width,
    ceilingArea,
    sideWall,
    includesCeiling,
    includesFloor,
  } = area

  let wallArea = 0
  // ── Normal walls ────────────────────────────

    const wallCount = Number(sideWall.split('-')[1]) || 1
    const singleWallArea = length
    wallArea = singleWallArea * wallCount

  // ── Ceiling / floor ─────────────────────────

  const ceiling = includesCeiling ? (ceilingArea || 0) : 0
  const floor = includesFloor ? length * width : 0

  return Math.max(0, wallArea + ceiling + floor)

}

// ── Total sqft across all areas ───────────────────────────────────────────────

export function totalSqft(areas: RoomArea[]): number {
  return areas.reduce((sum, a) => sum + calcAreaSqft(a), 0)
}

// ── Full cost breakdown ───────────────────────────────────────────────────────

export function calcCost(form: QuotationForm): CostSummary {

  // const finMult = FINISH_MULTIPLIER[form.finishType]
  // const styleSur = STYLE_SURCHARGE[form.designStyle]

  const lines: CostLineItem[] = form.areas.map(area => {

  const sqft = calcAreaSqft(area)

  const rate = Math.round(area.price || 0)

  const wallAmount = Math.round(sqft * rate)

  // Ceiling calculation
  const ceilingSqft = area.includesCeiling ? (area.ceilingArea || 0) : 0
  const ceilingRate = Math.round(area.ceilingPrice || 0)
  const ceilingAmount = Math.round(ceilingSqft * ceilingRate)

  const amount = wallAmount + ceilingAmount

  const aname =
    area.name === 'Custom'
      ? (area.customName || 'Custom Area')
      : area.name

  return {
    label: `${aname} (${area.paintProcess})`,
    sqft: Math.round(sqft + ceilingSqft),
    rate,
    amount,
  }

})
  // ── Special options ───────────────────────────────────────────────────────

  let specialCharges = 0

  const specEntries =
    Object.entries(form.specialOptions) as
    [keyof typeof form.specialOptions, boolean][]

  for (const [key, enabled] of specEntries) {
    if (enabled) {
      specialCharges += SPECIAL_OPTION_COST[key]
    }
  }

  let subtotal = lines.reduce((s, l) => s + l.amount, 0) + specialCharges

   if (form.discountValue && form.discountValue > 0) {
    if (form.discountType === 'percent') {
      subtotal = Math.round(subtotal * (1 - form.discountValue / 100))
    } else if (form.discountType === 'amount') {
      subtotal = Math.max(0, subtotal - form.discountValue)
    }
  }


  const gstPct = 18

  const gstAmount = Math.round((subtotal * gstPct) / 100)

  const grandTotal = subtotal + gstAmount

  return {
    lines,
    specialCharges,
    subtotal,
    gstPercent: gstPct,
    gstAmount,
    grandTotal,
  }
}

// ── Currency formatter (PDF-safe) ────────────────────────────────────────────

export function inr(n: number): string {
  return 'Rs. ' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}

// ── Date formatter ───────────────────────────────────────────────────────────

export function fmtDate(s: string): string {
  if (!s) return '—'

  return new Date(s).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

// ── Validity expiry ──────────────────────────────────────────────────────────

export function validUntil(dateStr: string, days: number): string {

  const d = new Date(dateStr)

  d.setDate(d.getDate() + days)

  return fmtDate(d.toISOString().split('T')[0])

}