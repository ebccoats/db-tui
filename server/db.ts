import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import pg from 'pg'
const { Pool } = pg
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})
export type Row = {
  id: string
  order: number
  description: string
  dialog: string
  deleted: boolean
}
export async function getAllRows(): Promise<Row[]> {
  const result = await pool.query<Row>(`
    SELECT id, "order", description, dialog, deleted
    FROM records
    ORDER BY "order"
  `)
  return result.rows
}