import type { CellValue, ColumnMeta, TableResult, ConnectionSummary } from '../../types'
import { useRef, useEffect, useState } from 'react'



export type CellEditorProps = {
  column: ColumnMeta
  value: CellValue
  caretPlacement: 'start' | 'end'
  onCommit: (value: CellValue) => void
}

function formatDraftValue(value: CellValue): string {
  if (value === null) return ''
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return String(value)
}

function parseDraftValue(column: ColumnMeta, draft: string): CellValue {
  if (column.kind === 'boolean') return draft === 'true'
  if (draft === '' && column.nullable) return null
  if (column.kind === 'integer') return parseInt(draft, 10)
  if (column.kind === 'numeric') return parseFloat(draft)
  return draft
}


export function CellEditor({ column, value, caretPlacement, onCommit }: CellEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(() => formatDraftValue(value))

  useEffect(() => {
    const input = inputRef.current
    if (!input) return

    input.focus()
    if (input.type === 'text' || input.type === 'number') {  
      const length = input.value.length
      const position = caretPlacement === 'start' ? 0 : length
      input.setSelectionRange(position, position)
    }
  }, [caretPlacement])

  function commit() {
    onCommit(parseDraftValue(column, draft))
  }

  if (column.kind === 'boolean') {
    return (
      <input
        ref={inputRef}
        type="checkbox"
        checked={draft === 'true'}
        onChange={(e) => {
          const next = e.target.checked ? 'true' : 'false'
          setDraft(next)
          onCommit(parseDraftValue(column, next))
        }}
      />
    )
  }

  const inputType =
    column.kind === 'integer' || column.kind === 'numeric' ? 'number' : 'text'
    
  return (
    <input
      ref={inputRef}
      type={inputType}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          commit()
        }
      }}
    />
  )
}


export async function saveCell(columnName: string, newValue: CellValue, tableData: TableResult, selectedConnection: ConnectionSummary, selectedTable: string,) {
    if (!tableData || !selectedConnection || !selectedTable) return

    const row = tableData.rows[active.row]
    const oldValue = row[columnName]

    if (oldValue === newValue) {
      exitEdit()
      return
    }

    const res = await fetch(
      `/api/tables/${selectedTable}?connection=${selectedConnection.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json'},
        body: JSON.stringify({
          primaryKey: getPrimaryKeyValues(row, tableData.primaryKey),
          column: columnName,
          value: newValue,
        }),
      },
    )

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error ?? `HTTP ${res.status}`)
    }

    setTableData((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        rows: prev.rows.map((r, i) => 
          i === active.row ? { ...r, [columnName]: newValue } : r,
        ),
      }
    })

    exitEdit()
  }