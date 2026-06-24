import type { ConnectionSummary } from '../../types'
import { TreeList } from '../shared/TreeList'
import { useListNavigation } from '../../hooks/useListNavigation'

export type DatabasePanelProps = {
    connections: ConnectionSummary[]
    loading?: boolean
    error?: string | null
    enabled?: boolean // panel is open
    onConnect: (connection: ConnectionSummary) => void
}

export function DatabasePanel({ 
    connections, 
    loading,
    error,
    enabled = true,
    onConnect,
}: DatabasePanelProps) {
    const { selectedIndex } = useListNavigation({
        itemCount: connections.length,
        enabled: enabled && !loading && !error,
        onConfirm: (index) => onConnect(connections[index]),
    })

    if (loading) return <p>Loading connections...</p>
    if (error) return <p>Error: {error}</p>
    if (connections.length === 0) return <p>No connections configured.</p>


    return (
        <>
            <p>Select a database connection. j/k move, Enter connect.</p>
            <TreeList
                rootLabel="connections"
                items={connections}
                getKey={(conn) => conn.id}
                getLabel={(conn) => conn.name}
                onSelect={onConnect}
                selectedIndex={selectedIndex}
            />
        </>
    )
}