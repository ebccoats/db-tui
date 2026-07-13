import { useEffect, useState, useRef } from 'react'
import type { ConnectionSummary, TableResult, CellValue, ColumnMeta } from './types'
import { AppShell } from './components/layout/AppShell'
import { PanelFrame } from './components/panels/PanelFrame'
import { DatabasePanel } from './components/panels/DatabasePanel'
import { TablePanel } from './components/panels/TablePanel'
import { ViewPanel } from './components/panels/ViewPanel'
import { HelpPanel } from './components/panels/HelpPanel'
import { useGlobalKeymap } from './hooks/useGlobalKeymap'
import { useTableNavigation } from './hooks/vimTableNavigator'
import { DataTable } from './components/data/DataTable'
import { getPrimaryKeyValues } from './rowUtils'
import { applyVisibleColumns, sortRows } from './tableUtils'

export type PanelId = 
  | 'database-select' 
  | 'table-select' 
  | 'view-select'
  | 'help-select'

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

  const [viewColumns, setViewColumns] = useState<ColumnMeta[]>([])
  const [viewColumnsLoading, setViewColumnsLoading] = useState(false)
  const [viewColumnsError, setViewColumnsError] = useState<string | null>(null)
  const [primarySort, setPrimarySort] = useState<string | null>(null)
  const [secondarySort, setSecondarySort] = useState<string | null>(null)

  const [visibleColumns, setVisibleColumns] = useState<string[] | null>(null)

  const [tableData, setTableData] = useState<TableResult | null>(null)
  const [tableDataLoading, setTableDataLoading] = useState(false)
  const [tableDataError, setTableDataError] = useState<string | null>(null)

  const tableRef = useRef<HTMLTableElement>(null)
  const isTableReady = tableData !== null && openPanel === null

  const { active, mode, caretPlacement, exitEdit } = useTableNavigation(
    tableRef,
    isTableReady,
  )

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

  useEffect(() => {
    if (
      openPanel !== 'view-select' ||
      !selectedConnection ||
      !selectedTable
    ) {
      return
    }

    setViewColumnsLoading(true)
    setViewColumnsError(null)

    fetch(
      `/api/tables/${selectedTable}?connection=${selectedConnection.id}`,
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: TableResult) => setViewColumns(data.columns))
      .catch((err) => setViewColumnsError(String(err)))
      .finally(() => setViewColumnsLoading(false))
    }, [openPanel, selectedConnection, selectedTable])


  useEffect(() => {
    if (
      !selectedConnection || 
      !selectedTable ||
      !visibleColumns ||
      visibleColumns.length === 0
    ) {
      setTableData(null)
      return
    }

    setTableDataLoading(true)
    setTableDataError(null)

    fetch(`/api/tables/${selectedTable}?connection=${selectedConnection.id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data:TableResult) => {
          const visible = applyVisibleColumns(data, visibleColumns)
          setTableData({
              ...visible,
              rows: sortRows(visible.rows, primarySort, secondarySort),
          })
      })
      .catch((err) => setTableDataError(String(err)))
      .finally(() => setTableDataLoading(false))
  }, [selectedConnection, selectedTable, visibleColumns, primarySort, secondarySort])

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
    hasTable: selectedTable !== null,
  })

  async function handleCellCommit(columnName: string, newValue: CellValue) {
    if (!tableData || !selectedConnection || !selectedTable) return

    const row = tableData.rows[active.row]
    const oldValue = row[columnName]

    if (oldValue === newValue) {
      exitEdit()
      return
    }

    try {
      const res = await fetch(
        `/api/tables/${selectedTable}?connection=${selectedConnection.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json'},
          body: JSON.stringify({
            primaryKey: getPrimaryKeyValues(row, tableData.primaryKey),
            column: columnName,
            value: newValue,
          }),
        },
      )
    
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? `HTTP ${res.status}`)
      }

      setTableData((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          rows: prev.rows.map((r, i) => 
            i === active.row ? { ...r, [columnName]: newValue } : r,
          ),
        }
      })

      exitEdit()
    } catch (err) {
      setTableDataError(String(err))
    }
  }

  return (
    <>
      <AppShell
        onOpenPanel={openPanelById}
        hasConnection={selectedConnection !== null}
        hasTable={selectedTable !== null}
        showSplash={tableData === null && !tableDataLoading}
      >
        {tableDataLoading && <p>Loading table...</p>}
        {tableDataError && <p>Error: {tableDataError}</p>}
        {tableData && (
          <DataTable 
            tableData={tableData} 
            tableRef={tableRef} 
            active={active}
            mode={mode}
            caretPlacement={caretPlacement}
            onCellCommit={handleCellCommit}
          />
        )}
      </AppShell>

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
            setVisibleColumns(null)
            setTableData(null)
            setPrimarySort(null)
            setSecondarySort(null)
            setOpenPanel('view-select')
          }}
        />
      </PanelFrame>

      <PanelFrame
        id="view-select"
        title={
          selectedTable ? `View settings for [${selectedTable}]` : 'View'
        }
        open={openPanel === 'view-select'}
        onClose={closePanel}
      >
        <ViewPanel 
          tableName={selectedTable}
          columns={viewColumns}
          loading={viewColumnsLoading}
          error={viewColumnsError}
          enabled={openPanel === 'view-select'}
          initialSelection={visibleColumns}
          initialPrimarySort={primarySort}
          initialSecondarySort={secondarySort}
          onConfirm={({ visibleColumns, primarySort, secondarySort}) => {
            setVisibleColumns(visibleColumns)
            setPrimarySort(primarySort)
            setSecondarySort(secondarySort)
            closePanel()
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
