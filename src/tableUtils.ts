import type { ColumnMeta, Row, TableResult } from './types'

export function applyVisibleColumns(
    data: TableResult,
    visibleColumns: string[],
): TableResult {
    const retained = [...new Set([...data.primaryKey, ...visibleColumns])]

    const columns: ColumnMeta[] = visibleColumns
        .map((name) => data.columns.find((col) => col.name === name))
        .filter((col): col is ColumnMeta => col !== undefined)

    const rows: Row[] = data.rows.map((row) =>
        Object.fromEntries(retained.map((name) => [name, row[name]])),
    )

    return {
        ...data,
        columns,
        rows,
    }
}

export function sortRows(
    rows: Row[],
    primarySort: string | null,
    secondarySort: string | null,
): Row[] {
    if (!primarySort && !secondarySort) return rows

    return [...rows].sort((rowA, rowB) => {
        const sortColumns = [primarySort, secondarySort].filter(Boolean) as string[]
        for (const columnName of sortColumns) {
            const valueA = rowA[columnName]
            const valueB = rowB[columnName]

            if (valueA === valueB) continue
            if (valueA === null) return 1
            if (valueB === null) return -1
            if (typeof valueA === 'number' && typeof valueB === 'number'){
                return valueA - valueB
            }
            return String(valueA).localeCompare(String(valueB))
        }
        return 0
    })
}
