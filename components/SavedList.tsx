'use client'
import { useEffect, useState } from 'react'
import { inr } from '@/lib/calc'
import { Clock, ArchiveX, RefreshCw } from 'lucide-react'
import { clsx } from 'clsx'

interface SavedRow {
  id:            string
  quotation_no:  string
  customer_name: string
  date:          string
  grand_total:   number
  status:        'draft' | 'sent' | 'accepted'
  created_at:    string
}

const STATUS_STYLE: Record<string, string> = {
  draft:    'bg-obsidian-100 text-obsidian-600',
  sent:     'bg-blue-100 text-blue-700',
  accepted: 'bg-green-100 text-green-700',
}

interface Props {
  onLoad?: (id: string) => void
}

export default function SavedList({ onLoad }: Props) {
  const [rows,    setRows]    = useState<SavedRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/quotations')
      const json = await res.json()
      if (json.success) setRows(json.data || [])
      else setError(json.error || 'Failed to load')
    } catch { setError('Network error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-8 text-obsidian-400 gap-2">
      <RefreshCw className="w-4 h-4 animate-spin" /> Loading…
    </div>
  )

  if (error) return (
    <div className="text-sm text-obsidian-400 text-center py-6">
      <p className="font-medium text-red-500 mb-1">Could not load</p>
      <p className="text-xs">{error}</p>
      <p className="text-xs mt-2 text-obsidian-300">Set MYSQL_* env variables to enable DB storage.</p>
    </div>
  )

  if (rows.length === 0) return (
    <div className="text-center py-8">
      <ArchiveX className="w-8 h-8 mx-auto text-obsidian-200 mb-2" />
      <p className="text-sm text-obsidian-400">No saved quotations yet</p>
    </div>
  )

  return (
    <div className="space-y-2">
      {rows.map(r => (
        <button key={r.id} type="button"
          onClick={() => onLoad?.(r.id)}
          className="w-full text-left p-3 rounded-xl border border-obsidian-100 hover:border-amber-300 hover:bg-amber-50 transition-all">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-mono text-obsidian-500">{r.quotation_no}</span>
            <span className={clsx('text-xs px-2 py-0.5 rounded-full font-semibold', STATUS_STYLE[r.status] || STATUS_STYLE.draft)}>
              {r.status}
            </span>
          </div>
          <p className="text-sm font-semibold text-obsidian-800 truncate">{r.customer_name || '—'}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="flex items-center gap-1 text-xs text-obsidian-400">
              <Clock className="w-3 h-3" />
              {new Date(r.created_at).toLocaleDateString('en-IN')}
            </span>
            <span className="text-xs font-mono font-bold text-amber-700">{inr(r.grand_total)}</span>
          </div>
        </button>
      ))}
    </div>
  )
}
