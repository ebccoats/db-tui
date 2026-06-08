import type { Row } from './types'

export function getRowKey(row: Row, index: number): string {
  const id = row.id
  if (typeof id === 'string' || typeof id === 'number') {
    return String(id)
  }
  return String(index)
}