import type { RefObject } from 'react'
import type { TableResult, CellValue } from '../../types'
import { getRowKey } from '../../rowUtils'
import { renderCellValue } from './cellUtils'
import { CellEditor } from './CellEditor'

type DataTableProps = {
  tableData: TableResult
  tableRef: RefObject<HTMLTableElement | null>
  active: { row: number; col: number }
  mode: 'normal' | 'insert'
  caretPlacement: 'start' | 'end'
  onCellCommit: (columnName: string, newValue: CellValue) => void
}

export function DataTable({ tableData, tableRef, active, mode, caretPlacement, onCellCommit}: DataTableProps) {
  return (
    <div className="data">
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
                const isEditing = mode === 'insert' && isActive
                
                return (
                  <td key={col.name} data-active={isActive ? 'true' : undefined}>
                    {isEditing ? (
                      <CellEditor
                        column={col}
                        value={row[col.name]}
                        caretPlacement={caretPlacement}
                        onCommit={(newValue) => onCellCommit(col.name, newValue)}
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