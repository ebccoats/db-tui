import { useRef, useEffect, useState } from 'react'
import type { CellValue, ConnectionSummary, TableResult, ColumnMeta } from './types'
import { useTableNavigation } from './hooks/vimTableNavigator'
import { getRowKey, getPrimaryKeyValues } from './rowUtils'

type Screen = 'connections' | 'tables' | 'data'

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