import { treeBranch } from './treeUtils'

export type TreeListProps<T> = {
    rootLabel: string
    items: T[]
    getKey: (item: T) => string
    getLabel: (item: T) => string
    getDisabled?: (item: T) => boolean
    onSelect: (item: T) => void
    selectedIndex?: number
}

export function TreeList<T>({
    rootLabel,
    items,
    getKey,
    getLabel,
    getDisabled,
    onSelect,
    selectedIndex,
}: TreeListProps<T>) {
    return (
        <pre className="tree-list">
            <div className="tree-root">{rootLabel}</div>
            {items.map((item, index) => (
                <div
                    key={getKey(item)}
                    className="tree-row"
                    data-active={selectedIndex === index ? 'true' : undefined}
                    data-disabled={getDisabled?.(item) ? 'true' : undefined}
                    onClick={() => {
                        if (!getDisabled?.(item)) onSelect(item)
                    }}
                    role="button"
                    tabIndex={-1}
                >
                    {treeChildPrefix(index, items.length)}
                    {getLabel(item)}
                </div>
            ))}
        </pre>
    )
}

function treeChildPrefix(index: number, total: number): string {
    return `   ${treeBranch(index, total)}`
}
