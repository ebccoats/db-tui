import { TreeList } from '../shared/TreeList'
import { useListNavigation } from '../../hooks/useListNavigation'

export type TablePanelProps = {
    connectionName: string | null
    tables: string[]
    loading?: boolean
    error?: string | null
    enabled?: boolean
    onSelect: (table: string) => void
}

export function TablePanel({
    connectionName,
    tables,
    loading,
    error,
    enabled = true,
    onSelect,
}: TablePanelProps) {
    const { selectedIndex } = useListNavigation({
        itemCount: tables.length,
        enabled: enabled && !loading && !error,
        onConfirm: (index) => onSelect(tables[index]),
    })

    if (!connectionName) {
        return <p>Connect to a database first.</p>
    }
    if (loading) return <p>Loading tables...</p>
    if (error) return <p>Error: {error}</p>
    if (tables.length === 0) return <p>No tables found.</p>

    return (
        <>
            <p>Choose a table.</p>
            <TreeList
                rootLabel={connectionName}
                items={tables}
                getKey={(table) => table}
                getLabel={(table) => table}
                onSelect={onSelect}
                selectedIndex={selectedIndex}
            />
        </>
    )
}