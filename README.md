# HomeQuote — Interior & Exterior Design Quotation System

A responsive single-page Next.js 14 app for generating home interior and exterior design quotations with PDF export and optional MySQL storage.

---

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:3000
```

Click **"Sample"** in the header to auto-fill the form with demo data, then **"Download PDF"** to see the quotation.

---

## Project Structure

```
homequote/
├── app/
│   ├── globals.css              # Tailwind + Fraunces/Jost fonts, custom classes
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Main single-page app
│   └── api/
│       └── quotations/
│           └── route.ts         # MySQL REST API (GET/POST/DELETE)
├── components/
│   ├── FormElements.tsx         # Input, Select, Checkbox, NumInput, ChipSelect, SectionCard
│   ├── AreaCard.tsx             # Collapsible room/area measurement card
│   ├── CostSidebar.tsx          # Live cost estimate sidebar (desktop)
│   └── SavedList.tsx            # Saved quotations panel (MySQL-backed)
└── lib/
    ├── types.ts                 # All types, enums, constants, sample data
    ├── calc.ts                  # Area sqft calc, cost engine, formatters
    └── pdf.ts                   # jsPDF A4 PDF generation
```

---

## Features

### Form Sections
| Section | Fields |
|---------|--------|
| Customer Details | Name, Phone, Email, Street, City, Pin Code |
| Provider Details | Name, Phone, Email, Company/Team Name |
| Project Info | Project Type (5 options), Design Style, Finish Type, Date, Color Palette picker |
| Areas | Dynamic add/remove, per-area: room name, paint process, L×W×H, windows, doors, ceiling/floor toggle |
| Special Options | Textures, Patterns, Murals, Metallic Finish, Stencil, Ombré, Wallpaper, Grill Work |
| Notes | Free text, validity days |

### Cost Calculation
```
Paintable Area = 2(L+W)×H − windows×15 − doors×21 + ceiling + floor
Rate = Base (by paint process) × finish multiplier × (1 + style surcharge)
Area Cost = sqft × rate
Special Options = flat add-on per selected option
GST = 18% on subtotal
```

**Base rates (₹/sqft):**
| Process | Rate |
|---------|------|
| Fresh Paint | ₹22 |
| Repainting | ₹18 |
| Touch-up | ₹12 |
| Primer + Paint | ₹28 |

### PDF Export
- A4 portrait layout
- Header with company brand and quotation meta
- Client + Provider info blocks side-by-side
- Project details strip
- Area measurements table (jspdf-autotable)
- Special options list
- Cost breakdown table
- Grand total highlight bar
- Notes, Terms & Conditions
- Signature lines
- Page numbers on all pages

### MySQL Storage (optional)
Set these env vars in `.env.local`:
```env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=yourpassword
MYSQL_DATABASE=homequote
```

Create the table once:
```sql
CREATE TABLE IF NOT EXISTS quotations (
  id           VARCHAR(64) PRIMARY KEY,
  quotation_no VARCHAR(32) NOT NULL,
  customer_name VARCHAR(120),
  date         DATE,
  grand_total  DECIMAL(12,2),
  status       ENUM('draft','sent','accepted') DEFAULT 'draft',
  data         JSON NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

Without MySQL configured, the app works fully — quotations just aren't persisted server-side (localStorage keeps the current session).

---

## Extending the Form

### Add a new project type
```ts
// lib/types.ts
export type ProjectType = '...' | 'Renovation'  // add here
export const PROJECT_TYPES: ProjectType[] = [..., 'Renovation']
```

### Add a new special option
```ts
// lib/types.ts
export interface SpecialOptions {
  // ...
  flooringInstall: boolean   // add to interface
}

export const SPECIAL_OPTIONS_LABELS = [
  // ...
  { key: 'flooringInstall', label: 'Flooring Install', icon: '🪵' },
]

export const SPECIAL_OPTION_COST = {
  // ...
  flooringInstall: 9500,
}
```

### Change pricing
Edit `RATES`, `FINISH_MULTIPLIER`, `STYLE_SURCHARGE` in `lib/types.ts`.

---

## Tech Stack

| Package | Use |
|---------|-----|
| `next` 14 | App Router |
| `react` 18 | useState for all dynamic state |
| `jspdf` | Client-side PDF generation |
| `jspdf-autotable` | PDF tables |
| `tailwindcss` | Styling |
| `lucide-react` | Icons |
| `mysql2` | Optional DB (server-side only) |
| `clsx` | Conditional classnames |
