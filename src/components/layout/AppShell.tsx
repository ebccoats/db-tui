import { MenuBar } from "./MenuBar"
import { SplashScreen } from "./SplashScreen"
import { ShortcutBar } from "./ShortcutBar"
import type { PanelId } from '../../App'

type AppShellProps = {
    onOpenPanel: (id: PanelId) => void
    hasConnection: boolean
    hasTable: boolean
    showSplash: boolean
    children?: React.ReactNode
}

export function AppShell({
    onOpenPanel,
    hasConnection,
    hasTable,
    showSplash,
    children,
}: AppShellProps) {
    return (
        <div className="container">
            <MenuBar 
                onOpenPanel={onOpenPanel} 
                hasConnection={hasConnection} 
                hasTable={hasTable}
            />
            <ShortcutBar />

            <div className="main">
                {showSplash && (
                    <div className="splash-container">
                        <SplashScreen />
                    </div>
                )}
                {children}
            </div>
        </div>
    )
}