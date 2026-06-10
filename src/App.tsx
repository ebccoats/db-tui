import { useRef, useEffect, useState } from 'react'
import type { CellValue, ConnectionSummary, TableResult, ColumnMeta } from './types'
import { useTableNavigation } from './hooks/vimTableNavigator'
import { getRowKey, getPrimaryKeyValues } from './rowUtils'

type Screen = 'connections' | 'tables' | 'data'

type CellEditorProps = {
  column: ColumnMeta
  value: CellValue
  caretPlacement: 'start' | 'end'
  onCommit: (value: CellValue) => void
}

function renderCellValue(value: CellValue) {
  if (typeof value === 'boolean') {
    return <input type="checkbox" defaultChecked={value} readOnly />
  }
  if (value === null ) return ''
  return String(value)
}

function CellEditor({ column, value, caretPlacement, onCommit }: CellEditorProps) {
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

export default function App() {
  const [screen, setScreen] = useState<Screen>('connections')
  const [connections, setConnections] = useState<ConnectionSummary[]>([])
  const [tables, setTables] = useState<string[]>([])
  const [selectedConnection, setSelectedConnection] = useState<ConnectionSummary | null>(null)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [tableData, setTableData] = useState<TableResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const tableRef = useRef<HTMLTableElement>(null) 
  const isTableReady = screen === 'data' && !loading && !error && (tableData?.rows.length ?? 0) > 0 
  const { active, mode, caretPlacement, exitEdit } = useTableNavigation(tableRef, isTableReady)

  async function saveCell(columnName: string, newValue: CellValue) {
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

  useEffect(() => {
    if (screen !== 'connections') return

    setLoading(true)
    setError(null)
    fetch('/api/connections')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: ConnectionSummary[]) => setConnections(data))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
    }, [screen])

  useEffect(() => {
    if (screen !== 'tables' || !selectedConnection) return

    setLoading(true)
    setError(null)
    fetch(`/api/tables?connection=${selectedConnection.id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: string[]) => setTables(data))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [screen, selectedConnection])

  useEffect(() => {
    if (screen !== 'data' || !selectedConnection || !selectedTable) return

    setLoading(true)
    setError(null)
    fetch(`/api/tables/${selectedTable}?connection=${selectedConnection.id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: TableResult) => setTableData(data))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [screen, selectedConnection, selectedTable])
 
  if (loading) return <p>Loading</p>
  if (error) return <p>Error: {error}</p>


  // Screen 1: pick database
  if (screen === 'connections') {
    return (
      <div>
        <h1>Choose a database</h1>
      {connections.map((conn) => (
        <button
          key={conn.id}
          onClick={() => {
            setSelectedConnection(conn)
            setScreen('tables')
          }}
          >
            {conn.name}
          </button>
      ))}
      </div>
    )
  }

  // Screen 2: pick table
  if (screen === 'tables' && selectedConnection) {
    return (
      <div>
        <button onClick={() => setScreen('connections')}> &lt;- Back</button>
        <h1>{selectedConnection.name}</h1>
        <h2>Choose a table</h2>
        {tables.map((table) => (
          <button
            key={table}
            onClick={() => {
              setSelectedTable(table)
              setScreen('data')
            }}
            >
              {table}
            </button>
        ))}
      </div>
    )
  }

// Screen 3: data table
if (!tableData) return <p>No table data</p>

return (
  <div>
    <button onClick={() => setScreen('tables')}> &lt;- Back </button>
    <table ref={tableRef} tabIndex={0}>
      <thead>
        <tr>
          {tableData.columns.map((col) => (
            <th key={col.name}>{col.name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableData.rows.map((row, rowIndex) => (
          <tr key={getRowKey(row, rowIndex)} data-table-row={rowIndex + 1}>
            {tableData.columns.map((col, columnIndex) => {
              const isActive = active.row === rowIndex && active.col === columnIndex
              const isEditingCell = mode === 'insert' && isActive

              return (
                <td key={col.name}
                  data-active={isActive ? 'true' : undefined}
                  >
                  {isEditingCell ? (
                    <CellEditor
                      column={col}
                      value={row[col.name]}
                      caretPlacement={caretPlacement}
                      onCommit={(newValue) => {
                        saveCell(col.name, newValue).catch((err) => {
                          setError(String(err))
                        })
                      }}
                      />
                  ) : (
                    renderCellValue(row[col.name])
                  )}
                  </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
}