'use client'

import { RoomArea, AREA_PRESETS, PAINT_PROCESSES, PaintProcess, SIDE_WALLS, SideWalls } from '@/lib/types'
import { calcAreaSqft } from '@/lib/calc'
import { Input, Select, Checkbox } from './FormElements'
import { Trash2, ChevronDown, ChevronUp, Ruler } from 'lucide-react'
import { useState } from 'react'
import { clsx } from 'clsx'

interface Props {
  area: RoomArea
  index: number
  onUpdate: (a: RoomArea) => void
  onDelete: () => void
  total: number
}

const PROCESS_OPTS = PAINT_PROCESSES.map(p => ({ value: p, label: p }))
const NAME_OPTS = AREA_PRESETS.map(p => ({ value: p, label: p }))
const WALL_OPTS = SIDE_WALLS.map(p => ({ value: p, label: p }))

export default function AreaCard({ area, index, onUpdate, onDelete, total }: Props) {

  const [open, setOpen] = useState(true)

  const sqft = calcAreaSqft(area)

  const name =
    area.name === 'Custom'
      ? area.customName || 'Custom Area'
      : area.name

  const set = <K extends keyof RoomArea>(k: K, v: RoomArea[K]) =>
    onUpdate({ ...area, [k]: v })

  return (

    <div
      className={clsx(
        'card-area anim-slide-up group border transition-all duration-200',
        open ? 'border-obsidian-200' : 'border-obsidian-100'
      )}
    >

      {/* Header */}

      <div
        className="flex items-center gap-3 cursor-pointer select-none"
        onClick={() => setOpen(o => !o)}
      >

        <div className="w-7 h-7 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-obsidian-900 text-sm truncate">
            {name}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            <Ruler className="w-3 h-3 text-obsidian-300" />
            <span className="text-xs text-obsidian-400">
              {area.length} × {area.width} × {area.height} ft
            </span>
            <span className="badge">
              {Math.round(sqft)} sq ft
            </span>
          </div>
        </div>

        {total > 1 && (

          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              onDelete()
            }}
            className="btn-danger opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

        )}

        <div className="text-obsidian-400">
          {open
            ? <ChevronUp className="w-4 h-4" />
            : <ChevronDown className="w-4 h-4" />
          }
        </div>
      </div>


      {/* Body */}

      {open && (

        <div className="mt-5 space-y-5 anim-fade-in">

          {/* Room Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <Select
              label="Area / Room"
              options={NAME_OPTS}
              value={area.name || ""}
              onChange={e => set('name', e.target.value)}
              placeholder="Select Area"
            />

            {area.name === 'Custom' && (

              <Input
                label="Custom Area Name"
                placeholder="e.g. Pooja Room"
                value={area.customName}
                onChange={e => set('customName', e.target.value)}
              />

            )}

          </div>


          {/* Wall Type */}
          <Select
            label="Wall"
            options={WALL_OPTS}
            value={area.sideWall || ""}
            onChange={e => set('sideWall', e.target.value as SideWalls)}
            placeholder="Select Wall"
          />

          {/* Paint Process */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Paint Process"
              options={PROCESS_OPTS}
              value={area.paintProcess || ""}
              onChange={e => set('paintProcess', e.target.value as PaintProcess)}
              placeholder="Select Paint Process"
            />
            <Input
              label="Price / sqft"
              type="number"
              placeholder="Enter price"
              value={area.price || ''}
              onChange={e => set('price', Number(e.target.value))}
            />
          </div>

          {/* Area Input */}
          <div>
            {/* <p className="field-label mb-3">Area</p> */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5 w-full">
                <p className="text-xs font-semibold tracking-widest uppercase text-obsidian-400">
                  Area (sq ft)
                </p>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={area.length || ''}
                  inputMode="numeric"
                  onChange={e => set('length', Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-obsidian-200 bg-white px-3
                  text-sm font-semibold text-obsidian-900 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Ceiling & Floor */}
          <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            label="Include Ceiling"
            checked={area.includesCeiling}
            onChange={(v) =>
              onUpdate({
                ...area,
                includesCeiling: v,
                ceilingPaintProcess: v ? area.ceilingPaintProcess : undefined,
                ceilingPrice: v ? area.ceilingPrice : undefined,
              })
            }
          />
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <Checkbox
              label="Include Floor"
              checked={area.includesFloor}
              onChange={(v) => set('includesFloor', v)}
              desc={`Adds ${area.length * area.width} sq ft`}
            />
          </div>


          {/* Ceiling Section */}

          {area.includesCeiling && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-4 anim-fade-in">
              <p className="text-xs font-semibold uppercase tracking-wider text-black-700">
                Ceiling Paint Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select
                  label="Ceiling Paint Process"
                  options={PROCESS_OPTS}
                  value={area.ceilingPaintProcess || ''}
                  onChange={e =>
                    set('ceilingPaintProcess', e.target.value as PaintProcess)
                  }
                  placeholder="Select Paint Process"
                />
                <Input
                  label="Ceiling Price / sqft"
                  type="number"
                  placeholder="Enter ceiling price"
                  value={area.ceilingPrice || ''}
                  onChange={e => set('ceilingPrice', Number(e.target.value))}
                />
                <Input
                  label="Ceiling Area (sq ft)"
                  type="number"
                  placeholder="Enter ceiling area"
                  value={area.ceilingArea || ''}
                  onChange={e => set('ceilingArea', Number(e.target.value))}
                />
              </div>
            </div>
          )}


          {/* Calculated Area */}

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">

            <span className="text-xs text-amber-700 font-semibold">
              Calculated Paintable Area
            </span>

            <span className="font-mono font-bold text-amber-800 text-lg whitespace-nowrap">
              {Math.round(sqft)} sq ft
            </span>

          </div>

        </div>

      )}

    </div>

  )

}