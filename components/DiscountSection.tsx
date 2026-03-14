'use client'

import { Input, Select } from './FormElements'
import { QuotationForm } from '@/lib/types'
import { clsx } from 'clsx'

interface Props {
  discountType: QuotationForm['discountType']
  discountValue: QuotationForm['discountValue']
  onUpdate: (type: 'discountType' | 'discountValue', value: any) => void
}

export default function DiscountSection({ discountType, discountValue, onUpdate }: Props) {
  return (
    <div
      className={clsx(
        'card-area anim-slide-up group border transition-all duration-200',
        'p-4 space-y-3' // padding and spacing
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-black-700">
        Discount
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        {/* Discount Type */}
        <Select
          label="Type"
          options={[
            { value: 'percent', label: 'Percentage (%)' },
            { value: 'amount', label: 'Fixed Amount (₹)' },
          ]}
          value={discountType || 'percent'}
          onChange={e => onUpdate('discountType', e.target.value)}
        />

        {/* Discount Value */}
        <Input
          label="Value"
          type="number"
          placeholder={discountType === 'percent' ? 'e.g. 10' : 'e.g. 500'}
          value={discountValue || ''}
          onChange={e => onUpdate('discountValue', Number(e.target.value))}
        />
      </div>
    </div>
  )
}