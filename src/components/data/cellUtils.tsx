import type { CellValue } from '../../types'

export function renderCellValue(value: CellValue) {
    if (typeof value === 'boolean') {
        return <input type="checkbox" defaultChecked={value} readOnly />
    }
    if (value === null) return ''
    return String(value)
}