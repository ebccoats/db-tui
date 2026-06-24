import type { ColumnMeta } from '../../types'
import { TreeList } from '../shared/TreeList'
import { useListNavigation } from '../../hooks/useListNavigation'
import { useState, useEffect } from 'react'


export type ViewPanelProps = {
    tableName: string | null
    columns: ColumnMeta[]
    loading?: boolean
    error?: string | null
    enabled?: boolean // panel is open
    onConfirm: (visibleColumns: string[]) => void
}

type FocusedPane = 'selected' | 'available'

export function ViewPanel({
    tableName,
    columns,
    loading,
    error,
    enabled = true,
    onConfirm,
}: ViewPanelProps) {
    const [focusedPane, setFocusedPane] = useState<FocusedPane>('available')
    const [selectedNames, setSelectedNames] = useState<string[]>([])

    const availableColumns = columns;
    const selectedColumns = selectedNames
        .map((name) => columns.find((col) => col.name === name))
        .filter((col): col is ColumnMeta => col !== undefined)

    function toggleColumn(name: string) {
        setSelectedNames((prev) => 
            prev.includes(name) 
            ? prev.filter((toggleName) => toggleName !== name) 
            : [...prev, name],
        )
    }

    function removeColumnAt(index: number) {
        setSelectedNames((prev) => prev.filter((_, i) => i !== index))
    }

    const panelEnabled = enabled && !loading && !error && columns.length > 0

    const availableNav = useListNavigation({
        itemCount: availableColumns.length,
        enabled: panelEnabled && focusedPane === 'available',
        onConfirm: (index) => {
            toggleColumn(availableColumns[index].name)
        },
    })

    const selectedNav = useListNavigation({
        itemCount: selectedColumns.length,
        enabled: panelEnabled && focusedPane === 'selected',
        onConfirm: (index) => {
            removeColumnAt(index)
        },
    })

    useEffect(() => {
        if (!panelEnabled) return

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'h') {
                event.preventDefault()
                setFocusedPane('selected')
            }
            if (event.key === 'l') {
                event.preventDefault()
                setFocusedPane('available')
            }
        }

        document.addEventListener('keydown', onKeyDown, true)
        return () => document.removeEventListener('keydown', onKeyDown, true)
    }, [panelEnabled])
  
    useEffect(() => {
        setSelectedNames([])
        setFocusedPane('available')
    }, [columns])

    function handleOk() {
        if (selectedNames.length === 0) return
        onConfirm(selectedNames)
    }

    if (!tableName) {
        return <p>Select a table first.</p>
    }
    if (loading) return <p>Loading columns...</p>
    if (error) return <p>Error: {error}</p>
    if (columns.length === 0) return <p>No columns found in table.</p>


    return (
        <>
        <p>
            Choose columns to appear. j/k move, enter add/remove, h left pane, l right pane
        </p>

        <div className="view-panel-body">
            <div className="pane-container">
                <div 
                    className="view-pane"
                    data-focused={focusedPane === 'selected' ? 'true' : undefined}
                >
                    <p className="view-pane-label">selected for view</p>
                    {selectedColumns.length === 0 ? (
                        <p className="view-pane-placeholder">-</p>
                    ) : (
                        <TreeList 
                            rootLabel=""
                            items={selectedColumns}
                            getKey={(col) => col.name}
                            getLabel={(col) => col.name}
                            onSelect={(col) => removeColumnAt(selectedNames.indexOf(col.name))}
                            selectedIndex={selectedNav.selectedIndex}
                        />
                    )}  
                </div>

                <div 
                    className="view-pane"
                    data-focused={focusedPane === 'available' ? 'true' : undefined}
                >
                    <p className="view-pane-label">available columns in [{tableName}]</p>
                    <TreeList
                        rootLabel=""
                        items={availableColumns}
                        getKey={(col) => col.name}
                        getLabel={(col) => 
                            selectedNames.includes(col.name) ? `${col.name} ✓` : col.name
                        }
                        onSelect={(col) => toggleColumn(col.name)}
                        selectedIndex={availableNav.selectedIndex}
                    />
                </div>
            </div>
        </div>
        <div className="view-panel-footer">
            <button 
                type="button" 
                {...{ 'size': 'small' }} 
                disabled={selectedNames.length === 0}
                onClick={handleOk}
            >
                OK
            </button>
        </div>
        </>
    )
}