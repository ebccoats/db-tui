import type { ColumnMeta, Row, TableResult } from './types'

export function applyVisibleColumns(
    data: TableResult,
    visibleColumns: string[],
): TableResult {
    const columns: ColumnMeta[] = visibleColumns
        .map((name) => data.columns.find((col) => col.name === name))
        .filter((col): col is ColumnMeta => col !== undefined)

    const rows: Row[] = data.rows.map((row) =>
        Object.fromEntries(visibleColumns.map((name) => [name, row[name]])),
    )

    return {
        ...data,
        columns,
        rows,
    }
}