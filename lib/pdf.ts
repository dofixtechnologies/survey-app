import { QuotationForm, CostSummary } from './types'
import { inr, fmtDate, validUntil, calcAreaSqft } from './calc'
import { CellHookData } from 'jspdf-autotable'

export async function downloadPDF(form: QuotationForm, cost: CostSummary): Promise<void> {

  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable') as any

  const doc  = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const PW   = doc.internal.pageSize.getWidth()
  const PH   = doc.internal.pageSize.getHeight()

  const L = 14
  const R = PW - 14

  const C_INK:[number,number,number] = [33,30,27]
  const C_GOLD:[number,number,number] = [217,119,6]
  const C_MUTED:[number,number,number] = [122,109,96]
  const C_SURFACE:[number,number,number] = [250,247,244]
  const C_WHITE:[number,number,number] = [255,255,255]
  const C_BORDER:[number,number,number] = [232,226,219]

  let y = 0

  const setF = (style:'normal'|'bold'='normal',size=10)=>{
    doc.setFont('helvetica',style)
    doc.setFontSize(size)
  }

  const setTxt=(rgb:[number,number,number])=>doc.setTextColor(...rgb)

  const fillR=(x:number,fy:number,w:number,h:number,rgb:[number,number,number])=>{
    doc.setFillColor(...rgb)
    doc.rect(x,fy,w,h,'F')
  }

  const hRule=(fy:number)=>{
    doc.setDrawColor(...C_BORDER)
    doc.setLineWidth(0.3)
    doc.line(L,fy,R,fy)
  }

  const newPage=()=>{
    doc.addPage()
    y=20
  }

  const checkY=(need=30)=>{
    if(y>PH-need) newPage()
  }

  /* ───────── HEADER ───────── */

  fillR(0,0,PW,8,C_GOLD)
  fillR(0,8,PW,44,C_INK)

  setF('bold',20)
  setTxt(C_WHITE)
  doc.text('QUOTATION',L,26)

  setF('normal',8)
  setTxt([217,180,130])
  doc.text(form.provider.companyName || 'Service Provider',L,33)
  doc.text(`Tel: ${form.provider.phone} • ${form.provider.email}`,L,39)

  setF('bold',9)
  setTxt(C_GOLD)
  doc.text(form.quotationNo,R,22,{align:'right'})

  setF('normal',8)
  setTxt([200,190,180])
  doc.text(`Date: ${fmtDate(form.date)}`,R,29,{align:'right'})
  doc.text(`Valid until: ${validUntil(form.date,form.validityDays)}`,R,36,{align:'right'})
  doc.text(`Prepared by: ${form.provider.name}`,R,43,{align:'right'})

  y=60

  /* ───────── CUSTOMER & PROVIDER BOXES ───────── */

  const boxW=(PW-28-6)/2
  const boxH=38

  fillR(L,y,boxW,boxH,C_SURFACE)
  doc.rect(L,y,boxW,boxH,'S')

  setF('bold',7.5)
  setTxt(C_GOLD)
  doc.text('BILL TO',L+4,y+7)

  setF('bold',9.5)
  setTxt(C_INK)
  doc.text(form.customer.name || '—',L+4,y+14)

  setF('normal',8)
  setTxt(C_MUTED)
  doc.text(form.customer.phone || '—',L+4,y+20)
  doc.text(form.customer.email || '—',L+4,y+26)
  doc.text(`${form.customer.street || ''}, ${form.customer.city || ''} — ${form.customer.pinCode || ''}`,L+4,y+32,{maxWidth:boxW-8})

  const bx=L+boxW+6

  fillR(bx,y,boxW,boxH,C_SURFACE)
  doc.rect(bx,y,boxW,boxH,'S')

  setF('bold',7.5)
  setTxt(C_GOLD)
  doc.text('SERVICE PROVIDER',bx+4,y+7)

  setF('bold',9.5)
  setTxt(C_INK)
  doc.text(form.provider.companyName || form.provider.name,bx+4,y+14)

  setF('normal',8)
  setTxt(C_MUTED)
  doc.text(form.provider.name,bx+4,y+20)
  doc.text(form.provider.phone,bx+4,y+26)
  doc.text(form.provider.email,bx+4,y+32)

  y+=boxH+10

  /* ───────── AREA TABLE ───────── */

  setF('bold',11)
  setTxt(C_INK)
  doc.text('Area & Process Details',L,y)

  hRule(y+3)
  y+=9

  const rows:any[]=[]

  form.areas.forEach(area=>{

    const wallSqft=calcAreaSqft({...area,includesCeiling:false,includesFloor:false})
    const wallRate=area.price || 0
    const wallCost=wallSqft * wallRate

    const ceilingSqft=area.includesCeiling ? (area.ceilingArea || 0) : 0
    const ceilingRate=area.ceilingPrice || 0
    const ceilingCost=ceilingSqft * ceilingRate

    const totalCost=wallCost + ceilingCost

    const areaName=area.name==='Custom'
      ? (area.customName || 'Custom Area')
      : area.name

    const wallText=wallSqft
      ? `${wallSqft.toLocaleString()} × ${inr(wallRate)}`
      : '—'

    const ceilingText=ceilingSqft
      ? `${ceilingSqft.toLocaleString()} × ${inr(ceilingRate)}`
      : '—'

    rows.push([
      area.paintProcess || '—',
      areaName,
      wallText,
      ceilingText,
      inr(totalCost)
    ])

  })

  autoTable(doc,{
    startY:y,
    head:[['Process','Area','Walls (SqFt × Rate)','Ceiling (SqFt × Rate)','Total Cost']],
    body:rows,
    theme:'grid',
    headStyles:{fillColor:C_INK,textColor:C_WHITE,fontSize:8,fontStyle:'bold'},
    bodyStyles:{fontSize:8,textColor:C_INK},
    columnStyles:{
      0:{cellWidth:30},
      1:{cellWidth:40},
      2:{halign:'center'},
      3:{halign:'center'},
      4:{halign:'right',fontStyle:'bold'}
    },
    alternateRowStyles:{fillColor:[250,247,244]},
    margin:{left:L,right:14}
  })

  y=(doc as any).lastAutoTable.finalY + 10

  /* ───────── COST BREAKDOWN ───────── */

  checkY(60)

  setF('bold',11)
  setTxt(C_INK)
  doc.text('Cost Breakdown',L,y)

  hRule(y+3)
  y+=9

  const rawSubtotal =
    cost.lines.reduce((s,l)=>s+l.amount,0) +
    cost.specialCharges

  let discountAmount=0
  let discountLabel=''

  if(form.discountValue && form.discountValue>0){

    if(form.discountType==='percent'){
      discountAmount=Math.round(rawSubtotal*form.discountValue/100)
      discountLabel=`Discount (${form.discountValue}%)`
    }

    if(form.discountType==='amount'){
      discountAmount=form.discountValue
      discountLabel='Discount'
    }

  }

  const taxableAmount=rawSubtotal-discountAmount

  autoTable(doc,{
    startY:y,

    head:[['Description','Sqft','Rate / sqft','Amount']],

    body:[

      ...cost.lines.map(l=>[
        l.label,
        l.sqft.toLocaleString(),
        inr(l.rate),
        inr(l.amount)
      ]),

      ['Subtotal','—','—',inr(rawSubtotal)],

      ...(discountAmount>0
        ? [[discountLabel,'—','—','- '+inr(discountAmount)]]
        : []),

      ['Taxable Amount','—','—',inr(taxableAmount)],

      [`GST @ ${cost.gstPercent}%`,'—','—',inr(cost.gstAmount)],

      ['Grand Total','—','—',inr(cost.grandTotal)]

    ],

    theme:'grid',

    headStyles:{
      fillColor:C_INK,
      textColor:C_WHITE,
      fontSize:8,
      fontStyle:'bold'
    },

    bodyStyles:{
      fontSize:8.5,
      textColor:C_INK
    },

    columnStyles:{
      0:{cellWidth:90},
      1:{halign:'right'},
      2:{halign:'right'},
      3:{halign:'right',fontStyle:'bold'}
    },

    alternateRowStyles:{
      fillColor:[250,247,244]
    },

    didParseCell:(data: CellHookData)=>{
      if(data.cell.raw?.toString().includes('Discount')){
        data.cell.styles.textColor=[200,0,0]
      }
    },

    margin:{left:L,right:14}
  })

  y=(doc as any).lastAutoTable.finalY + 10

  /* ───────── NOTES ───────── */

  if(form.notes?.trim()){

    checkY(30)

    setF('bold',10)
    setTxt(C_INK)
    doc.text('Notes & Instructions',L,y)

    hRule(y+3)
    y+=8

    fillR(L,y,PW-28,20,C_SURFACE)

    setF('normal',8.5)
    setTxt(C_MUTED)

    doc.text(form.notes,L+4,y+8,{maxWidth:PW-36})

    y+=26
  }

  /* ───────── TERMS ───────── */

  checkY(30)

  const terms=[
    `This quotation is valid for ${form.validityDays} days from the date of issue.`,
    '50% advance payment required before work commences.',
    'All prices include materials and labour unless specified otherwise.'
  ]

  setF('bold',9)
  setTxt(C_INK)
  doc.text('Terms & Conditions',L,y)

  hRule(y+3)
  y+=8

  setF('normal',7.5)
  setTxt(C_MUTED)

  terms.forEach((t,i)=>{
    doc.text(`${i+1}. ${t}`,L,y+i*5)
  })

  y+=terms.length*5+6

  /* ───────── SIGNATURE ───────── */

  checkY(28)

  hRule(y)
  y+=8

  setF('normal',7.5)
  setTxt(C_MUTED)

  doc.text('Customer Signature',L,y+12)
  doc.text('Provider Signature',R,y+12,{align:'right'})

  doc.line(L,y+18,L+50,y+18)
  doc.line(R-50,y+18,R,y+18)

  /* ───────── FOOTER ───────── */

  const pages=doc.getNumberOfPages()

  for(let p=1;p<=pages;p++){

    doc.setPage(p)

    fillR(0,PH-10,PW,10,C_INK)

    setF('normal',7)
    setTxt([150,140,130])

    doc.text(`${form.provider.companyName || 'Service Provider'} — ${form.quotationNo} — Confidential`,L,PH-4)

    doc.text(`Page ${p} of ${pages}`,R,PH-4,{align:'right'})
  }

  doc.save(`${form.quotationNo}.pdf`)
}