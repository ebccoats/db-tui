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

function isReachable (conn: ConnectionSummary): boolean {
    return conn.reachable
}

function connectionLabel(conn: ConnectionSummary): string {
    return isReachable(conn) ? conn.name : `${conn.name} X`
}

export function DatabasePanel({ 
    connections, 
    loading,
    error,
    enabled = true,
    onConnect,
}: DatabasePanelProps) {
    const reachableCount = connections.filter(isReachable).length

    const { selectedIndex } = useListNavigation({
        itemCount: connections.length,
        enabled: enabled && !loading && !error && reachableCount > 0,
        isItemSelectable: (index) => isReachable(connections[index]),
        onConfirm: (index) => {
            const conn = connections[index]
            if (isReachable(conn)) onConnect(conn)
        },
    })

    if (loading) return <p>Loading connections...</p>
    if (error) return <p>Error: {error}</p>
    if (connections.length === 0) return <p>No connections configured.</p>
    if (reachableCount === 0) {
        return <p>No connections are reachable. Check settings.yaml and try again.</p>
    }


    return (
        <>
            <p>
                Select a database connection. j/k move, Enter connects. Fix broken connections in settings.yaml.
            </p>
            <TreeList
                rootLabel="connections"
                items={connections}
                getKey={(conn) => conn.id}
                getLabel={(conn) => conn.name}
                getDisabled={(conn) => !isReachable(conn)}
                onSelect={(conn) => {
                    if (isReachable(conn)) onConnect(conn)
                }}
                selectedIndex={selectedIndex}
            />
        </>
    )
}