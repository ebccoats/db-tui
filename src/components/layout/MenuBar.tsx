import type { PanelId } from '../../App'

type MenuBarProps = {
    onOpenPanel: (id: PanelId) => void
    hasConnection: boolean
}

export function MenuBar({ onOpenPanel, hasConnection }: MenuBarProps) {
    return (
        <div className="top" box-="square" shear-="top">
            <div className="header">
                <span>Menu</span>
            </div>
            <div className="menu-buttons">
                <button
                    {...{ 'size-' : 'small' }}
                    onClick={() => onOpenPanel('database-select')}
                >
                    \d database
                </button> 
                <button
                    {...{ 'size-' : 'small' }}
                    disabled={!hasConnection}
                    onClick={() => onOpenPanel('table-select')}
                >
                    \t table 
                </button>
                <button
                    {...{ 'size-' : 'small' }}
                    onClick={() => onOpenPanel('help-select')}
                >
                    \h help 
                </button>
            </div>
        </div>
    )
}