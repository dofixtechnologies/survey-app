// ─── Enumerations ─────────────────────────────────────────────────────────────

export type ProjectType =
  | 'Interior'
  | 'Exterior'
  | 'Painting'
  | 'Wall Grill Painting'
  | 'Other'

export type DesignStyle =
  | 'Modern'
  | 'Contemporary'
  | 'Minimalist'
  | 'Traditional'
  | 'Industrial'
  | 'Custom'

export type FinishType =
  | 'Matte'
  | 'Glossy'
  | 'Semi-Gloss'
  | 'Satin'
  | 'Eggshell'
  | 'Textured'

export type PaintProcess =
  | ''
  | 'Fresh Paint'
  | 'Repainting'
  | 'Touch-up'
  | 'Primer + Paint'

export type SideWalls =
  | ''
  | 'Side Wall-1'
  | 'Side Wall-2'
  | 'Side Wall-3'
  | 'Side Wall-4'
  | 'Custom-Wall'

export type AreaName = string


// ─── Area / Room ──────────────────────────────────────────────────────────────

export interface RoomArea {

  id: string

  name: string
  customName: string

  length: number
  width: number
  height: number

  sideWall: SideWalls
  

  paintProcess?: PaintProcess
  price: number

  includesCeiling: boolean
  includesFloor: boolean

  windows: number
  doors: number

  /* Ceiling options */
  ceilingPaintProcess?: PaintProcess
  ceilingPrice?: number
  ceilingArea?: number

}


// ─── Special Options ──────────────────────────────────────────────────────────

export interface SpecialOptions {
  textures: boolean
  patterns: boolean
  murals: boolean
  metallicFinish: boolean
  stencilWork: boolean
  ombreEffect: boolean
  wallpaperInstall: boolean
  grillWork: boolean
}


// ─── Customer & Provider ──────────────────────────────────────────────────────

export interface ContactInfo {
  name: string
  phone: string
  email: string
  street: string
  city: string
  pinCode: string
}

export interface ProviderInfo {
  name: string
  phone: string
  email: string
  companyName: string
}


// ─── Quotation ────────────────────────────────────────────────────────────────

export interface QuotationForm {

  quotationNo: string
  date: string

  customer: ContactInfo
  provider: ProviderInfo

  projectType: ProjectType
  designStyle: DesignStyle
  finishType: FinishType

  colorPalette: string
  customColor: string

  areas: RoomArea[]

  specialOptions: SpecialOptions
  discountType?: 'percent' | 'amount'
  discountValue?: number

  notes: string
  validityDays: number

}


export interface CostLineItem {

  label: string
  sqft: number
  rate: number
  amount: number

}

export interface CostSummary {

  lines: CostLineItem[]
  specialCharges: number
  subtotal: number

  gstPercent: number
  gstAmount: number

  grandTotal: number

}


// ─── Constants ────────────────────────────────────────────────────────────────

export const PROJECT_TYPES: ProjectType[] = [
  'Interior',
  'Exterior',
  'Painting',
  'Wall Grill Painting',
  'Other',
]

export const DESIGN_STYLES: DesignStyle[] = [
  'Modern',
  'Contemporary',
  'Minimalist',
  'Traditional',
  'Industrial',
  'Custom',
]

export const FINISH_TYPES: FinishType[] = [
  'Matte',
  'Glossy',
  'Semi-Gloss',
  'Satin',
  'Eggshell',
  'Textured',
]

export const PAINT_PROCESSES: PaintProcess[] = [
  'Fresh Paint',
  'Repainting',
  'Touch-up',
  'Primer + Paint',
]

export const SIDE_WALLS: SideWalls[] = [
  'Side Wall-1',
  'Side Wall-2',
  'Side Wall-3',
  'Side Wall-4',
  'Custom-Wall',
]

export const AREA_PRESETS = [
  'Living Room',
  'Master Bedroom',
  'Bedroom 2',
  'Bedroom 3',
  'Kitchen',
  'Dining Room',
  'Bathroom',
  'Study / Home Office',
  'Balcony',
  'Corridor / Passage',
  'Staircase',
  'Facade / Front Wall',
  'Boundary Wall',
  'Garage',
  'Terrace',
  'Fence',
  'Gate / Grill',
  'Custom',
]


export const SPECIAL_OPTIONS_LABELS: {
  key: keyof SpecialOptions
  label: string
  icon: string
}[] = [

  { key: 'textures', label: 'Textures', icon: '🪨' },
  { key: 'patterns', label: 'Patterns', icon: '◈' },
  { key: 'murals', label: 'Murals', icon: '🎨' },
  { key: 'metallicFinish', label: 'Metallic Finish', icon: '✦' },
  { key: 'stencilWork', label: 'Stencil Work', icon: '⬡' },
  { key: 'ombreEffect', label: 'Ombré Effect', icon: '≋' },
  { key: 'wallpaperInstall', label: 'Wallpaper Install', icon: '▦' },
  { key: 'grillWork', label: 'Grill / Railing', icon: '⊞' },

]


// ─── Pricing (INR / sqft) ─────────────────────────────────────────────────────

// export const RATES: Record<PaintProcess, number> = {
//   'Fresh Paint': 22,
//   'Repainting': 18,
//   'Touch-up': 12,
//   'Primer + Paint': 28,

// }

// export const FINISH_MULTIPLIER: Record<FinishType, number> = {

//   'Matte': 1.0,
//   'Eggshell': 1.05,
//   'Satin': 1.1,
//   'Semi-Gloss': 1.15,
//   'Glossy': 1.2,
//   'Textured': 1.4,

// }

export const STYLE_SURCHARGE: Record<DesignStyle, number> = {

  Minimalist: 0,
  Modern: 0.05,
  Contemporary: 0.08,
  Traditional: 0.1,
  Industrial: 0.12,
  Custom: 0.15,

}

export const SPECIAL_OPTION_COST: Record<keyof SpecialOptions, number> = {

  textures: 4500,
  patterns: 3500,
  murals: 12000,
  metallicFinish: 6000,
  stencilWork: 3000,
  ombreEffect: 4000,
  wallpaperInstall: 5500,
  grillWork: 8000,

}


// ─── Defaults ─────────────────────────────────────────────────────────────────

export function newArea(): RoomArea {

  return {

    id: crypto.randomUUID(),

    name: '',
    customName: '',

    length: 0,
    width: 10,
    height: 10,

    sideWall: '',

    paintProcess: '',
    price: 0,

    includesCeiling: false,
    includesFloor: false,

    windows: 0,
    doors: 0,

    ceilingPaintProcess: undefined,
    ceilingPrice: undefined,
    ceilingArea: undefined,

  }

}

// ─── Default Form ─────────────────────────────────────────

export const defaultForm: QuotationForm = {
  customer: {
    name: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    pinCode: '',
  },

  provider: {
    name: '',
    companyName: '',
    phone: '',
    email: '',
  },

  projectType: PROJECT_TYPES[0],

  date: new Date().toISOString().split('T')[0],

  areas: [newArea()], // uses your existing helper

  specialOptions: {} as SpecialOptions, // prevents type mismatch
  discountType: 'percent',
  discountValue: 0,

  notes: '',

  validityDays: 30,
  quotationNo: "",
  designStyle: "Modern",
  finishType: "Matte",
  colorPalette: "",
  customColor: ""
}

// ─── Sample Form ─────────────────────────────────────────

export const sampleForm = (): QuotationForm => ({

  ...defaultForm,

  customer: {
    name: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    pinCode: '',
  },

  provider: {
    name: '',
    companyName: '',
    phone: '',
    email: '',
  },

  areas: [
    {
      ...newArea(),
      name: '',
      length: 20,
      width: 15,
    },
    {
      ...newArea(),
      name: '',
      length: 15,
      width: 12,
    },
  ],

  notes: 'Accent wall in living room. Use low VOC paints.',
})