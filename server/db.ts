import { getConnection } from './config'
import { Row, ColumnMeta, TableResult, CellValue } from '../src/types'
import { mapColumnKind, quoteIdent } from './serverUtils'
import pg from 'pg'
const { Pool } = pg
const pools = new Map<string, pg.Pool>()

type UpdateCellInput = {
  primaryKey: Record<string, CellValue>
  column: string
  value: CellValue
}

export async function pingConnection(connectionId: string): Promise<boolean> {
  const { url } = getConnection(connectionId)
  const pool = new Pool({
    connectionString: url,
    connectionTimeoutMillis: 3000,
    max: 1,
  })
  try {
    await pool.query('SELECT 1')
    return true
  } catch {
    return false
  } finally {
    await pool.end()
  }
}

function getPool(connectionId?: string): pg.Pool {
  const { id, url } = getConnection(connectionId)
  let pool = pools.get(id)
  if (!pool) {
    pool = new Pool({ connectionString: url })
    pools.set(id, pool)
  }
  return pool
}

function assertSafeIdentifier(name: string): void {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
      throw new Error(`Invalid table name: ${name}`)
    }
}

export async function updateCell(
  tableName: string,
  connectionId: string | undefined,
  input: UpdateCellInput,
): Promise<void> {
  assertSafeIdentifier(tableName)
  assertSafeIdentifier(input.column)

  const pkColumns = await getPrimaryKey(tableName, connectionId)
  if (pkColumns.length === 0) {
    throw new Error('Table has no primary key')
  }

  for (const col of pkColumns) {
    assertSafeIdentifier(col)
    if (!(col in input.primaryKey)) {
      throw new Error(`Missing primary key column: ${col}`)
    }
  }

  if (pkColumns.includes(input.column)) {
    throw new Error(`Cannot update primary key column`)
  }

  const columns = await getColumns(tableName, connectionId)
  const columnMeta = columns.find((c) => c.name === input.column)
  if (!columnMeta) {
    throw new Error(`Unknown column: ${input.column}`)
  }

  const setClause = `${quoteIdent(input.column)} = $1`
  const whereParts = pkColumns.map(
    (col, i) => `${quoteIdent(col)} = $${i + 2}`,
  )
  const values = [
    input.value,
    ...pkColumns.map((col) => input.primaryKey[col]),
  ]

  const sql = `
    UPDATE ${quoteIdent(tableName)}
    SET ${setClause}
    WHERE ${whereParts.join(' AND ')}
    `
  
  const pool = getPool(connectionId)
  const result = await pool.query(sql, values)

  if (result.rowCount === 0) {
    throw new Error('Row not found')
  }
}

export async function listTables(connectionId?: string): Promise<string[]> {
  const pool = getPool(connectionId)
  const result = await pool.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE'
    ORDER BY table_name;
    `)
    return result.rows.map((row) => row.table_name)
}

export async function getColumns(tableName: string, connectionId?: string): Promise<ColumnMeta[]> {
  const pool = getPool(connectionId)
  const result = await pool.query(`
    SELECT column_name, data_type, is_nullable, udt_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = $1
    ORDER BY ordinal_position;
    `,
  [tableName],)
  return result.rows.map((row) => ({
    name: row.column_name,
    kind: mapColumnKind(row.data_type, row.udt_name),
    nullable: row.is_nullable === 'YES',
  }))
}

export async function getPrimaryKey(tableName: string, connectionId?: string): Promise<string[]> {
  const pool = getPool(connectionId)
  const result = await pool.query(`
    SELECT kcu.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
    WHERE tc.constraint_type = 'PRIMARY KEY'
    AND tc.table_schema = 'public'
    AND tc.table_name = $1
    ORDER BY kcu.ordinal_position;
    `,
  [tableName],)
    return result.rows.map((row) => row.column_name)
}

export async function getTable(tableName: string, connectionId?: string): Promise<TableResult> {
  const pool = getPool(connectionId)
  assertSafeIdentifier(tableName)

  const [columns, primaryKey, result] = await Promise.all([
    getColumns(tableName, connectionId),
    getPrimaryKey(tableName, connectionId),
    pool.query(`SELECT * FROM ${quoteIdent(tableName)}`),
  ])

  return {
    table: tableName,
    columns,
    primaryKey,
    rows: result.rows as Row[],
  }
}
