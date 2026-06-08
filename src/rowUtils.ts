import type { Row, CellValue } from './types'

export function getRowKey(row: Row, index: number): string {
  const id = row.id
  if (typeof id === 'string' || typeof id === 'number') {
    return String(id)
  }
  return String(index)
}

export function getPrimaryKeyValues(
    row:Row,
    primaryKeyColumns: string[],
): Record<string, CellValue> {
    return Object.fromEntries(
        primaryKeyColumns.map((col) => [col, row[col]]),
    )
}