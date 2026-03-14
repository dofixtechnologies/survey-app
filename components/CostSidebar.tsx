'use client'
import { CostSummary } from '@/lib/types'
import { inr } from '@/lib/calc'
import { TrendingUp } from 'lucide-react'

interface Props {
  cost:            CostSummary
  totalSqft:       number
  currencySymbol?: string
}

export default function CostSidebar({ cost, totalSqft }: Props) {
  return (
    <div className="card p-6 space-y-5 sticky top-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-amber-700" />
        </div>
        <h3 className="font-display text-lg font-medium text-obsidian-900">Live Estimate</h3>
      </div>

      {/* Area summary */}
      <div className="bg-parchment rounded-xl p-3 text-center">
        <p className="text-xs text-obsidian-400 font-semibold uppercase tracking-widest mb-1">Total Paintable Area</p>
        <p className="font-mono text-2xl font-bold text-obsidian-800">{totalSqft.toLocaleString()}</p>
        <p className="text-xs text-obsidian-400">sq ft across {cost.lines.length} area(s)</p>
      </div>

      {/* Per-area lines */}
      <div className="space-y-2">
        {cost.lines.map((l, i) => (
          <div key={i} className="flex items-start justify-between gap-2 py-1.5 border-b border-obsidian-50 last:border-0">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-obsidian-700 truncate">{l.label}</p>
              <p className="text-xs text-obsidian-400">{l.sqft} sqft @ {inr(l.rate)}/sqft</p>
            </div>
            <span className="text-xs font-mono font-semibold text-obsidian-800 shrink-0">{inr(l.amount)}</span>
          </div>
        ))}
      </div>

      {/* Special options */}
      {cost.specialCharges > 0 && (
        <div className="flex justify-between items-center text-sm py-1.5 border-b border-obsidian-100">
          <span className="text-obsidian-500">Special Options</span>
          <span className="font-mono text-obsidian-700">{inr(cost.specialCharges)}</span>
        </div>
      )}

      {/* Totals */}
      <div className="space-y-2 border-t border-obsidian-100 pt-4">
        <div className="flex justify-between text-sm">
          <span className="text-obsidian-500">Subtotal</span>
          <span className="font-mono text-obsidian-700">{inr(cost.subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-obsidian-500">GST ({cost.gstPercent}%)</span>
          <span className="font-mono text-obsidian-500">{inr(cost.gstAmount)}</span>
        </div>
      </div>

      {/* Grand total */}
      <div className="bg-amber-600 rounded-xl p-4 text-center">
        <p className="text-xs text-amber-200 font-semibold uppercase tracking-widest mb-1">Grand Total</p>
        <p className="font-display text-2xl font-medium text-white">{inr(cost.grandTotal)}</p>
      </div>
    </div>
  )
}
