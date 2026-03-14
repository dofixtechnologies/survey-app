'use client'
import { useState, useCallback, useMemo } from 'react'
import {
  QuotationForm, ContactInfo, ProviderInfo, SpecialOptions,
  PROJECT_TYPES, DESIGN_STYLES, FINISH_TYPES,
  SPECIAL_OPTIONS_LABELS, newArea, defaultForm, sampleForm,
} from '@/lib/types'
import { calcCost, totalSqft, inr } from '@/lib/calc'
import { downloadPDF } from '@/lib/pdf'
import {
  Input, Select, Textarea, Checkbox, ChipSelect, SectionCard,
} from '@/components/FormElements'
import AreaCard from '@/components/AreaCard'
import CostSidebar from '@/components/CostSidebar'
import SavedList from '@/components/SavedList'
import {
  FileDown, Plus, Sparkles, Save, User, Building2,
  Paintbrush, Layers, Palette, PenLine, ArchiveRestore,
  ChevronRight, ReceiptText,
} from 'lucide-react'
import { clsx } from 'clsx'
import DiscountSection from '@/components/DiscountSection'

// ─── Main page ────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [form,       setForm]       = useState<QuotationForm>(defaultForm)
  const [generating, setGenerating] = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [savedMsg,   setSavedMsg]   = useState('')
  const [showSaved,  setShowSaved]  = useState(false)

  const cost     = useMemo(() => calcCost(form),           [form])
  const sqft     = useMemo(() => totalSqft(form.areas),    [form.areas])
  const sqftRound = Math.round(sqft)

  // ── Helpers ────────────────────────────────────────────────────────────────

  const setCustomer = useCallback((patch: Partial<ContactInfo>) =>
    setForm(f => ({ ...f, customer: { ...f.customer, ...patch } })), [])

  const setProvider = useCallback((patch: Partial<ProviderInfo>) =>
    setForm(f => ({ ...f, provider: { ...f.provider, ...patch } })), [])

  const setSpecial = useCallback((key: keyof SpecialOptions, val: boolean) =>
    setForm(f => ({ ...f, specialOptions: { ...f.specialOptions, [key]: val } })), [])

  const addArea   = useCallback(() =>
    setForm(f => ({ ...f, areas: [...f.areas, newArea()] })), [])

  const updateArea = useCallback((id: string, a: typeof form.areas[0]) =>
    setForm(f => ({ ...f, areas: f.areas.map(x => x.id === id ? a : x) })), [])

  const deleteArea = useCallback((id: string) =>
    setForm(f => ({ ...f, areas: f.areas.filter(x => x.id !== id) })), [])

  // ── Actions ────────────────────────────────────────────────────────────────

  const handlePDF = async () => {
    setGenerating(true)
    try { await downloadPDF(form, cost) }
    catch (e) { console.error(e); alert('PDF generation failed. See console.') }
    finally   { setGenerating(false) }
  }

  const handleSave = async () => {
    setSaving(true); setSavedMsg('')
    try {
      const res = await fetch('/api/quotations', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ form, cost }),
      })
      const json = await res.json()
      setSavedMsg(json.success ? '✓ Saved successfully' : `Error: ${json.error}`)
    } catch { setSavedMsg('Network error') }
    finally { setSaving(false); setTimeout(() => setSavedMsg(''), 4000) }
  }

  const handleSample = () => {
    if (confirm('Load sample data? This will overwrite the current form.')) setForm(sampleForm())
  }

  // ── Dropdown option arrays ─────────────────────────────────────────────────
  const PT_OPTS  = PROJECT_TYPES.map(p => ({ value:p, label:p }))
  const DS_OPTS  = DESIGN_STYLES.map(s => ({ value:s, label:s }))
  const FT_OPTS  = FINISH_TYPES .map(t => ({ value:t, label:t }))

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-warm to-parchment">

      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-obsidian-100">

  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">

    {/* Logo */}
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-md">
        <Paintbrush className="w-5 h-5 text-white" />
      </div>

      <div className="leading-tight">
        <p className="font-display text-lg sm:text-xl font-semibold text-obsidian-900">
          HomeQuote
        </p>
        <p className="hidden sm:block text-xs text-obsidian-400">
          Interior & Exterior Design
        </p>
      </div>
    </div>


    {/* Right actions */}
    <div className="flex items-center gap-2 sm:gap-3">

      {/* Cost preview */}
      {sqftRound > 0 && (
        <div className="hidden md:flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-3 py-1.5 text-xs font-semibold">
          <ReceiptText className="w-3.5 h-3.5" />
          {inr(cost.grandTotal)}
        </div>
      )}

      {/* Saved */}
      <button
        onClick={() => setShowSaved(s => !s)}
        className="p-2 rounded-lg border border-obsidian-200 text-obsidian-500 hover:bg-obsidian-50 transition"
      >
        <ArchiveRestore className="w-4 h-4" />
      </button>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-obsidian-200 hover:bg-obsidian-50 transition"
      >
        <Save className="w-3.5 h-3.5" />
        {saving ? 'Saving…' : 'Save'}
      </button>

      {/* Sample */}
      <button
        onClick={handleSample}
        className="hidden md:flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-obsidian-200 hover:bg-obsidian-50 transition"
      >
        <Sparkles className="w-3.5 h-3.5" />
        Sample
      </button>

      {/* Primary CTA */}
      <button
        onClick={handlePDF}
        disabled={generating}
        className={clsx(
          "flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-sm rounded-xl px-4 py-2 shadow hover:shadow-lg transition",
          generating && "opacity-70 cursor-wait"
        )}
      >
        <FileDown className="w-4 h-4" />
        <span className="hidden sm:inline">
          {generating ? "Generating…" : "Download PDF"}
        </span>
        <span className="sm:hidden">PDF</span>
      </button>

    </div>

  </div>


  {/* Save status bar */}
  {savedMsg && (
    <div
      className={clsx(
        "text-center text-xs py-1.5 font-semibold",
        savedMsg.startsWith("✓")
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      )}
    >
      {savedMsg}
    </div>
  )}

</header>

      {/* ── Saved panel (slide-in) ────────────────────────────────────────── */}
      {showSaved && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-black/20" onClick={() => setShowSaved(false)} />
          <div className="relative bg-white w-80 h-full shadow-lifted overflow-y-auto p-5 space-y-4 anim-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-medium text-obsidian-900">Saved Quotations</h3>
              <button type="button" onClick={() => setShowSaved(false)} className="btn-ghost text-lg font-bold">×</button>
            </div>
            <SavedList />
          </div>
        </div>
      )}

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Hero line */}
        <div className="mb-8 anim-slide-up">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-obsidian-900 tracking-tight">
            Design Quotation
          </h1>
          <p className="text-obsidian-400 text-sm mt-1">
            Fill in the details below. Your PDF quotation is generated instantly.
          </p>
        </div>

        <div className="flex gap-7 items-start">

          {/* ── Left: Form ─────────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* ①  Customer Details */}
            <div className="anim-slide-up">
              <SectionCard
                title="Customer Details"
                subtitle="Information about the client this quotation is for"
                icon={<User className="w-5 h-5" />}
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Full Name" placeholder="Full Name"
                    value={form.customer.name}
                    onChange={e => setCustomer({ name: e.target.value })} />
                  <Input label="Contact Number" placeholder="Contact Number" type="tel"
                    value={form.customer.phone}
                    onChange={e => setCustomer({ phone: e.target.value })} />
                  <Input label="Email Address" placeholder="Email" type="email"
                    value={form.customer.email}
                    onChange={e => setCustomer({ email: e.target.value })}
                    wrapClass="sm:col-span-2" />
                </div>
                <div className="divider" />
                <div className="grid sm:grid-cols-3 gap-4">
                  <Input label="Street Address" placeholder="Address"
                    value={form.customer.street}
                    onChange={e => setCustomer({ street: e.target.value })}
                    wrapClass="sm:col-span-2" />
                  <Input label="Pin Code" placeholder="Pin Code"
                    value={form.customer.pinCode}
                    onChange={e => setCustomer({ pinCode: e.target.value })} />
                  <Input label="City" placeholder="City"
                    value={form.customer.city}
                    onChange={e => setCustomer({ city: e.target.value })} />
                </div>
              </SectionCard>
            </div>

            {/* ②  Service Provider Details */}
            <div className="anim-slide-up anim-delay-1">
              <SectionCard
                title="Service Provider"
                subtitle="Your company or team details"
                icon={<Building2 className="w-5 h-5" />}
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Provider Name" placeholder="Full Name"
                    value={form.provider.name}
                    onChange={e => setProvider({ name: e.target.value })} />
                  <Input label="Company / Team Name" placeholder="Your Company / Team Name"
                    value={form.provider.companyName}
                    onChange={e => setProvider({ companyName: e.target.value })} />
                  <Input label="Contact Number" placeholder="Contact Number" type="tel"
                    value={form.provider.phone}
                    onChange={e => setProvider({ phone: e.target.value })} />
                  <Input label="Email" placeholder="Email" type="email"
                    value={form.provider.email}
                    onChange={e => setProvider({ email: e.target.value })} />
                </div>
              </SectionCard>
            </div>

            {/* ③  Project Information */}
            <div className="anim-slide-up anim-delay-2">
              <SectionCard
                title="Project Information"
                subtitle="Service type and design preferences"
                icon={<Layers className="w-5 h-5" />}
              >
                <div className="grid sm:grid-cols-2 gap-5">
                  <Select label="Project Type"
                    options={PT_OPTS}
                    value={form.projectType}
                    onChange={e => setForm(f => ({ ...f, projectType: e.target.value as any }))} />
                 <div>
                    <label className="field-label">Quotation Date</label>
                    <input type="date" value={form.date}
                      onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                      className="field-input" />
                  </div>
                </div>

              </SectionCard>
            </div>

            {/* ④  Areas & Measurements */}
            <div className="anim-slide-up anim-delay-3">
              <SectionCard
                title="Areas & Measurements"
                subtitle={`${form.areas.length} area(s) · ${sqftRound.toLocaleString()} total sq ft`}
                icon={<Palette className="w-5 h-5" />}
                action={
                  <button type="button" onClick={addArea} className="btn-gold text-xs py-2 px-4">
                    <Plus className="w-3.5 h-3.5" /> Add Area
                  </button>
                }
              >
                <div className="space-y-3">
                  {form.areas.map((a, i) => (
                    <AreaCard
                      key={a.id}
                      area={a}
                      index={i}
                      total={form.areas.length}
                      onUpdate={updated => updateArea(a.id, updated)}
                      onDelete={() => deleteArea(a.id)}
                    />
                  ))}
                </div>

                <button type="button" onClick={addArea}
                  className="w-full mt-2 py-3 border-2 border-dashed border-obsidian-200 rounded-xl
                             text-obsidian-400 text-sm font-semibold hover:border-amber-400
                             hover:text-amber-600 hover:bg-amber-50 transition-all flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" /> Add Another Area
                </button>

                {/* Sqft summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {form.areas.map((a, i) => {
                    const s = Math.round(require('@/lib/calc').calcAreaSqft(a))
                    const n = a.name === 'Custom' ? (a.customName || 'Custom') : a.name
                    return (
                      <div key={a.id} className="bg-parchment rounded-xl p-3 text-center border border-obsidian-100">
                        <p className="text-xs text-obsidian-400 truncate mb-1">{n}</p>
                        <p className="font-mono font-bold text-obsidian-800">{s}</p>
                        <p className="text-xs text-obsidian-300">sq ft</p>
                      </div>
                    )
                  })}
                  <div className="bg-amber-50 rounded-xl p-3 text-center border border-amber-200">
                    <p className="text-xs text-amber-600 mb-1 font-semibold">Total</p>
                    <p className="font-mono font-bold text-amber-800">{sqftRound}</p>
                    <p className="text-xs text-amber-500">sq ft</p>
                  </div>
                </div>
                <DiscountSection
                  discountType={form.discountType}
                  discountValue={form.discountValue}
                  onUpdate={(field, value) => setForm(prev => ({ ...prev, [field]: value }))}
                />
              </SectionCard>
            </div>

            {/* ⑥  Notes */}
            <div className="anim-slide-up anim-delay-4">
              <SectionCard
                title="Notes & Instructions"
                subtitle="Any special requirements or additional information"
                icon={<PenLine className="w-5 h-5" />}
              >
                <Textarea
                  placeholder="Low-VOC paints preferred. Accent wall in living room. Work on weekdays only…"
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  rows={4}
                />
                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <Input label="Quotation Validity (days)"
                    type="number" min={1} max={365}
                    value={form.validityDays}
                    onChange={e => setForm(f => ({ ...f, validityDays: parseInt(e.target.value)||30 }))} />
                </div>
              </SectionCard>
            </div>

            {/* Bottom PDF button */}
            <div className="flex flex-wrap gap-3 justify-end pb-10">
              <button type="button" onClick={handleSave} disabled={saving} className="btn-outline">
                <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Quotation'}
              </button>
              <button type="button" onClick={handlePDF} disabled={generating}
                className={clsx('btn-gold text-base px-7 py-3', generating && 'opacity-70 cursor-wait')}>
                <FileDown className="w-5 h-5" />
                {generating ? 'Generating PDF…' : 'Download PDF Quotation'}
              </button>
            </div>
          </div>

          {/* ── Right: Live cost sidebar ────────────────────────────────────── */}
          <aside className="hidden xl:block w-72 shrink-0">
            <CostSidebar cost={cost} totalSqft={sqftRound} />
          </aside>
        </div>
      </main>

      {/* Mobile cost bar */}
      {cost.grandTotal >= 0 && (
        <div className="xl:hidden fixed bottom-0 inset-x-0 bg-amber-600 px-4 py-3 flex items-center justify-between shadow-lg z-30">
          <div>
            <p className="text-xs text-amber-200">Estimated Total · {sqftRound} sq ft</p>
            <p className="font-display text-xl font-medium text-white">{inr(cost.grandTotal)}</p>
          </div>
          <button type="button" onClick={handlePDF} disabled={generating}
            className="bg-white text-amber-700 font-semibold text-sm rounded-xl px-5 py-2.5 flex items-center gap-2 hover:bg-amber-50 active:scale-95 transition-all">
            <FileDown className="w-4 h-4" />
            {generating ? 'Wait…' : 'PDF'}
          </button>
        </div>
      )}
    </div>
  )
}
