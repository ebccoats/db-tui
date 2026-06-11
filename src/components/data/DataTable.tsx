import type { CellValue } from '../../types'


export function renderCellValue(value: CellValue) {
  if (typeof value === 'boolean') {
    return <input type="checkbox" defaultChecked={value} readOnly />
  }
  if (value === null ) return ''
  return String(value)
}

export function DataTable(tableData, tableRef) {
    // maybe this does not require tableData or tableRef but gets it passed in as an initializer? Or maybe this needs to be a table-builder function and the function that returns HTML is a different one? IDK 
    // Yeah it needs to be able to instantiate invisibly without having data to show yet, because it would be weird to pass data into AppShell to pass it along, that should happen in App.tsx right?
if (!tableData) return <p>No table data</p>

return (
  <div className="data" hidden>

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
