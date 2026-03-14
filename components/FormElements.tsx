'use client'
import { clsx } from 'clsx'
import { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'

// ── Field wrapper ─────────────────────────────────────────────────────────────
export function Field({
  label, hint, children, className,
}: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      <label className="field-label">{label}</label>
      {children}
      {hint && <p className="text-xs text-obsidian-400 mt-1">{hint}</p>}
    </div>
  )
}

// ── Text / Number input ────────────────────────────────────────────────────────
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string; hint?: string; wrapClass?: string
}
export function Input({ label, hint, wrapClass, className, ...props }: InputProps) {
  const el = <input className={clsx('field-input', className)} {...props} />
  if (!label) return el
  return <Field label={label} hint={hint} className={wrapClass}>{el}</Field>
}

// ── Select ────────────────────────────────────────────────────────────────────
type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  hint?: string
  wrapClass?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export function Select({
  label,
  hint,
  wrapClass,
  options,
  className,
  placeholder,
  value,
  ...props
}: SelectProps) {

  const el = (
    <div className="relative">
      <select
        className={clsx('field-input appearance-none pr-9', className)}
        value={value || ''} // make sure empty string triggers placeholder
        {...props}
      >
        {placeholder && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-400" />
    </div>
  )

  if (!label) return el
  return <Field label={label} hint={hint} className={wrapClass}>{el}</Field>
}

// ── Textarea ─────────────────────────────────────────────────────────────────
type TAProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }
export function Textarea({ label, hint, className, ...props }: TAProps) {
  const el = <textarea className={clsx('field-input resize-none', className)} rows={3} {...props} />
  if (!label) return el
  return <Field label={label} hint={hint}>{el}</Field>
}

// ── Number stepper ────────────────────────────────────────────────────────────
export function NumInput({
  label, value, onChange, min=0, step=1, unit,
}: {
  label?: string; value: number; onChange: (v: number) => void
  min?: number; step?: number; unit?: string
}) {
  const el = (
    <div className="flex items-center gap-0 w-fit">
      <button type="button"
        onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
        className="w-9 h-10 rounded-l-xl bg-parchment border border-r-0 border-obsidian-200 text-obsidian-500 hover:bg-amber-50 hover:text-amber-700 font-bold text-lg transition-colors flex items-center justify-center">
        −
      </button>
      <input type="number" value={value} min={min} step={step}
        onChange={e => onChange(parseFloat(e.target.value) || 0)}
        className="w-20 h-10 border border-obsidian-200 bg-white text-center text-sm focus:border-amber-400 focus:outline-none transition-colors" />
      <button type="button"
        onClick={() => onChange(+(value + step).toFixed(2))}
        className="w-9 h-10 rounded-r-xl bg-parchment border border-l-0 border-obsidian-200 text-obsidian-500 hover:bg-amber-50 hover:text-amber-700 font-bold text-lg transition-colors flex items-center justify-center">
        +
      </button>
      {unit && <span className="ml-2 text-xs text-obsidian-400">{unit}</span>}
    </div>
  )
  if (!label) return el
  return <Field label={label}>{el}</Field>
}

// ── Checkbox ──────────────────────────────────────────────────────────────────
export function Checkbox({
  label,
  checked,
  onChange,
  desc,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  desc?: string
}) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer select-none">

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 accent-amber-600 w-4 h-4"
      />

      <div>
        <span className="text-sm text-obsidian-800 font-medium">
          {label}
        </span>

        {desc && (
          <p className="text-xs text-obsidian-400 mt-0.5">
            {desc}
          </p>
        )}
      </div>

    </label>
  )
}

// ── Chip / Toggle button ──────────────────────────────────────────────────────
export function ChipSelect({
  label, options, value, onChange,
}: {
  label?: string
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
}) {
  const chips = (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button key={o.value} type="button"
          onClick={() => onChange(o.value)}
          className={clsx('chip transition-all duration-150',
            value === o.value ? 'chip-active' : 'chip-inactive'
          )}>
          {o.label}
        </button>
      ))}
    </div>
  )
  if (!label) return chips
  return <Field label={label}>{chips}</Field>
}

// ── Section card wrapper ──────────────────────────────────────────────────────
export function SectionCard({
  title, subtitle, icon, children, className, action,
}: {
  title?: string; subtitle?: string; icon?: ReactNode
  children: ReactNode; className?: string; action?: ReactNode
}) {
  return (
    <div className={clsx('card-section space-y-5', className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {icon && (
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-700 mt-0.5">
                {icon}
              </div>
            )}
            <div>
              {title && <h3 className="font-display text-xl font-medium text-obsidian-900 leading-tight">{title}</h3>}
              {subtitle && <p className="text-sm text-obsidian-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}
