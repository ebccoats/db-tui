import { useEffect, useState } from 'react'
import type { ConnectionSummary } from './types'
import { AppShell } from './components/layout/AppShell'
import { PanelFrame } from './components/panels/PanelFrame'
import { DatabasePanel } from './components/panels/DatabasePanel'
import { TablePanel } from './components/panels/TablePanel'
import { HelpPanel } from './components/panels/HelpPanel'
import { useGlobalKeymap } from './hooks/useGlobalKeymap'

export type PanelId = 'database-select' | 'table-select' | 'help-select'

export default function App() {
  const [openPanel, setOpenPanel] = useState<PanelId | null>(null)

  const [connections, setConnections] = useState<ConnectionSummary[]>([])
  const [connectionsLoading, setConnectionsLoading] = useState(true)
  const [connectionsError, setConnectionsError] = useState<string | null>(null)

  const [selectedConnection, setSelectedConnection] = useState<ConnectionSummary | null>(null)
  
  const [tables, setTables] = useState<string[]>([])
  const [tablesLoading, setTablesLoading] = useState(false)
  const [tablesError, setTablesError] = useState<string | null>(null)

  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  // tableData comes later when View panel is wired up

  useEffect(() => {
    setConnectionsLoading(true)
    setConnectionsError(null)

    fetch('/api/connections')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: ConnectionSummary[]) => setConnections(data))
      .catch((err) => setConnectionsError(String(err)))
      .finally(() => setConnectionsLoading(false))
    }, [])

    useEffect(() => {
      if (!selectedConnection) {
        setTables([])
        return
      }

    setTablesLoading(true)
    setTablesError(null)

    fetch(`/api/tables?connection=${selectedConnection.id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data:string[]) => setTables(data))
      .catch((err) => setTablesError(String(err)))
      .finally(() => setTablesLoading(false))
  }, [selectedConnection])

  function openPanelById(id: PanelId) {
    setOpenPanel(id)
  }
  
  function closePanel() {
    setOpenPanel(null)
  }

  useGlobalKeymap({
    enabled: openPanel === null,
    onOpenPanel: openPanelById,
    hasConnection: selectedConnection !== null,
  })

  return (
    <>
      <AppShell
        onOpenPanel={openPanelById}
        hasConnection={selectedConnection !== null}
        showSplash={selectedTable === null}
      />

      <PanelFrame
        id="database-select"
        title="Database Connection"
        open={openPanel === 'database-select'}
        onClose={closePanel}
      >
        <DatabasePanel
          connections={connections}
          loading={connectionsLoading}
          error={connectionsError}
          enabled={openPanel === 'database-select'}
          onConnect={(conn) => {
            setSelectedConnection(conn)
            setOpenPanel('table-select')
          }}
        />
      </PanelFrame>

      <PanelFrame
        id="table-select"
        title={
          selectedConnection
            ? `Tables in [${selectedConnection.name}]`
            : 'Tables'
        }
        open={openPanel === 'table-select'}
        onClose={closePanel}
      >
        <TablePanel
          connectionName={selectedConnection?.name ?? null}
          tables={tables}
          loading={tablesLoading}
          error={tablesError}
          enabled={openPanel === 'table-select'}
          onSelect={(table) => {
            setSelectedTable(table)
            closePanel()
            // View panel next: setOpenPanel('view-select')
          }}
        />
      </PanelFrame>

      <PanelFrame
        id="help-select"
        title="Help"
        open={openPanel === 'help-select'}
        onClose={closePanel}
      >
        <HelpPanel />
      </PanelFrame>
    </>
  )

}