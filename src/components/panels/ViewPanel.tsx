import type { ColumnMeta } from '../../types'
import { TreeList } from '../shared/TreeList'
import { useListNavigation } from '../../hooks/useListNavigation'
import { useState, useEffect } from 'react'


export type ViewPanelProps = {
    tableName: string | null
    columns: ColumnMeta[]
    loading?: boolean
    initialSelection?: string[] | null
    initialPrimarySort?: string | null
    initialSecondarySort?: string | null
    error?: string | null
    enabled?: boolean // panel is open
    onConfirm: (result: {
        visibleColumns: string[]
        primarySort: string | null
        secondarySort: string | null
    }) => void
}

type FocusedPane = 'selected' | 'available'

export function ViewPanel({
    tableName,
    columns,
    loading,
    initialSelection,
    initialPrimarySort,
    initialSecondarySort,
    error,
    enabled = true,
    onConfirm,
}: ViewPanelProps) {
    const [focusedPane, setFocusedPane] = useState<FocusedPane>('available')
    const [selectedNames, setSelectedNames] = useState<string[]>([])

    const [filterQuery, setFilterQuery] = useState('')
    const [isFilterMode, setIsFilterMode] = useState(false)

    const [primarySort, setPrimarySort] = useState<string | null>(null)
    const [secondarySort, setSecondarySort] = useState<string | null>(null)

    const availableColumns = columns;
    const selectedColumns = selectedNames
        .map((name) => columns.find((col) => col.name === name))
        .filter((col): col is ColumnMeta => col !== undefined)

    const q = filterQuery.toLowerCase()
    const filteredAvailable = 
        focusedPane === 'available' && q
        ? availableColumns.filter((col) => col.name.toLowerCase().includes(q))
        : availableColumns

    const filteredSelected = 
        focusedPane === 'selected' && q
        ? selectedColumns.filter((col) => col.name.toLowerCase().includes(q))
        : selectedColumns 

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
        itemCount: filteredAvailable.length,
        enabled: panelEnabled && focusedPane === 'available' && !isFilterMode,
        onConfirm: (index) => {
            toggleColumn(filteredAvailable[index].name)
        },
    })

    const selectedNav = useListNavigation({
        itemCount: filteredSelected.length,
        enabled: panelEnabled && focusedPane === 'selected' && !isFilterMode,
        onConfirm: (index) => {
            const name = filteredSelected[index].name
            setSelectedNames((prev) => prev.filter((n) => n !== name))
        },
    })

    useEffect(() => {
        if (!panelEnabled) return

        function onKeyDown(event: KeyboardEvent) {
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
                return
            } 

            if (isFilterMode) {
                if (event.key === 'Escape') {
                    event.preventDefault()
                    event.stopPropagation() // stop panel from closing
                    setIsFilterMode(false)
                    return
                }
                if (event.key === 'Backspace') {
                    event.preventDefault()
                    setFilterQuery((q) => q.slice(0, -1))
                    return
                }
                if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                    event.preventDefault()
                    setFilterQuery((q) => q + event.key)
                }
                return
            }

            if (event.key === 'Escape' && filterQuery) {
                event.preventDefault()
                event.stopPropagation()
                setFilterQuery('')
                return
            }
            if (event.key === '/') {
                event.preventDefault()
                setIsFilterMode(true)
                return
            }

            if (event.key === 'h') {
                event.preventDefault()
                setFocusedPane('selected')
            }
            if (event.key === 'l') {
                event.preventDefault()
                setFocusedPane('available')
            }
            
            if (focusedPane !== 'selected') return

            if (event.key === '<') {
                event.preventDefault()
                handleMoveUp()
            }
            if (event.key === '>') {
                event.preventDefault()
                handleMoveDown()
            }

            const highlighted = filteredSelected[selectedNav.selectedIndex]
            if (!highlighted) return

            if (event.key === '1') {
                event.preventDefault()
                togglePrimarySort(highlighted.name)
            }
            if (event.key === '2') {
                event.preventDefault()
                toggleSecondarySort(highlighted.name)
            }

        }

        document.addEventListener('keydown', onKeyDown, true)
        return () => document.removeEventListener('keydown', onKeyDown, true)
    }, [panelEnabled, focusedPane, isFilterMode, selectedNames.length, selectedNav.selectedIndex])
  
    useEffect(() => {
        if (!enabled) return
        setSelectedNames(initialSelection ?? [])
        setFocusedPane('available')
        setFilterQuery('')
        setIsFilterMode(false)
        setPrimarySort(initialPrimarySort ?? null)
        setSecondarySort(initialSecondarySort ?? null)
    }, [enabled, tableName, initialSelection, initialPrimarySort, initialSecondarySort])

    function handleOk() {
        if (selectedNames.length === 0) return
        onConfirm({
            visibleColumns: selectedNames,
            primarySort,
            secondarySort,
        })
    }

    function moveColumnUp(index: number) {
        setSelectedNames((prev) => {
            if (index <= 0) return prev
            const next = [...prev]
            ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
            return next
        })
    }

    function moveColumnDown(index: number) {
        setSelectedNames((prev) => {
            if (index < 0 || index >= prev.length - 1) return prev
            const next = [...prev]
            ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
            return next
        })
    }

    function handleMoveUp() {
        const index = selectedNav.selectedIndex
        if (index <= 0) return
        moveColumnUp(index)
        selectedNav.setSelectedIndex(index - 1)
    }

    function handleMoveDown() {
        const index = selectedNav.selectedIndex
        if (index >= selectedNames.length - 1) return
        moveColumnDown(index)
        selectedNav.setSelectedIndex(index + 1)
    }

    function togglePrimarySort(name: string) {
        setPrimarySort((prev) => (prev === name ? null : name))
        setSecondarySort((prev) => (prev === name ? null : prev))
    }

    function toggleSecondarySort(name: string) {
        setSecondarySort((prev) => (prev === name ? null : name))
        setPrimarySort((prev) => (prev === name ? null : prev))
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
            Choose columns to appear. j/k move, enter add/remove, h left pane, l right pane, &lt; &gt; reorder in left pane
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
                            items={filteredSelected}
                            getKey={(col) => col.name}
                            getLabel={(col) => {
                                let label = col.name
                                if (col.name === primarySort) label += ' [1 order]'
                                if (col.name === secondarySort) label += ' [2 order]'
                                return label
                            }}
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
                        items={filteredAvailable}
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
            <span>{filterQuery || isFilterMode ? `/${filterQuery}` : null}</span>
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
