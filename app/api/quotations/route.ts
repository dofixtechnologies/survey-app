import { NextRequest, NextResponse } from 'next/server'

// MySQL integration (optional — requires MYSQL_* env vars)
// npm install mysql2
// Set in .env.local:
//   MYSQL_HOST=localhost
//   MYSQL_USER=root
//   MYSQL_PASSWORD=yourpassword
//   MYSQL_DATABASE=homequote

async function getDB() {
  const mysql = await import('mysql2/promise')
  return mysql.createConnection({
    host:     process.env.MYSQL_HOST     || 'localhost',
    user:     process.env.MYSQL_USER     || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'homequote',
  })
}

// Create table SQL (run once):
// CREATE TABLE IF NOT EXISTS quotations (
//   id           VARCHAR(64) PRIMARY KEY,
//   quotation_no VARCHAR(32) NOT NULL,
//   customer_name VARCHAR(120),
//   date         DATE,
//   grand_total  DECIMAL(12,2),
//   status       ENUM('draft','sent','accepted') DEFAULT 'draft',
//   data         JSON NOT NULL,
//   created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//   updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
// );

export async function GET(req: NextRequest) {
  // If MySQL not configured, return empty
  if (!process.env.MYSQL_HOST) {
    return NextResponse.json({ success: true, data: [], note: 'MySQL not configured. Set MYSQL_* env vars.' })
  }
  try {
    const db = await getDB()
    const [rows] = await db.query(
      'SELECT id, quotation_no, customer_name, date, grand_total, status, created_at FROM quotations ORDER BY created_at DESC LIMIT 50'
    )
    await db.end()
    return NextResponse.json({ success: true, data: rows })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { form, cost } = body

  if (!process.env.MYSQL_HOST) {
    // Fallback: just return success (data not persisted on server)
    return NextResponse.json({ success: true, id: form.quotationNo, note: 'MySQL not configured — data not persisted' })
  }

  try {
    const db = await getDB()
    await db.query(
      `INSERT INTO quotations (id, quotation_no, customer_name, date, grand_total, data)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE data=VALUES(data), grand_total=VALUES(grand_total), updated_at=NOW()`,
      [
        form.quotationNo,
        form.quotationNo,
        form.customer.name,
        form.date,
        cost.grandTotal,
        JSON.stringify({ form, cost }),
      ]
    )
    await db.end()
    return NextResponse.json({ success: true, id: form.quotationNo })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 })

  if (!process.env.MYSQL_HOST) {
    return NextResponse.json({ success: true, note: 'MySQL not configured' })
  }
  try {
    const db = await getDB()
    await db.query('DELETE FROM quotations WHERE id=?', [id])
    await db.end()
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 })
  }
}
