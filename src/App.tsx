import { useRef, useEffect, useState } from 'react'
import type { Row } from './dummydata'
import { useTableNavigation } from './vimTableNavigator'


function renderCellValue(value: Row[keyof Row]) {
  if (typeof value === 'boolean') {
    return <input type="checkbox" defaultChecked={value} readOnly />
  }
  return String(value)
}
export default function App() {
  const tableRef = useRef<HTMLTableElement>(null) 
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isTableReady = !loading && !error && rows.length > 0;
  const { active } = useTableNavigation(tableRef, isTableReady)
  useEffect(() => {
    fetch('/api/rows')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data: Row[]) => setRows(data))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [])
  if (loading) return <p>Loading…</p>
  if (error) return <p>Error: {error}</p>
  if (rows.length === 0) return <p>No rows</p>
  const columnKeys = Object.keys(rows[0]) as (keyof Row)[]
  return (
    <table ref={tableRef} tabIndex={0}>
      <thead>
        <tr>
          {columnKeys.map((key) => (
            <th key={String(key)}>{String(key)}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={row.id} data-table-row={rowIndex + 1}>
            {columnKeys.map((key, columnIndex) => (
              <td
                key={String(key)}
                data-active={
                  active.row === rowIndex && active.col === columnIndex
                    ? 'true'
                    : undefined
                }
              >
                {renderCellValue(row[key])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
