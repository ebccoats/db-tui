import { MenuBar } from "./MenuBar"
import { SplashScreen } from "./SplashScreen"
import { ShortcutBar } from "./ShortcutBar"
import type { PanelId } from '../../App'

type AppShellProps = {
    onOpenPanel: (id: PanelId) => void
    hasConnection: boolean
    showSplash: boolean
}

export function AppShell({
    onOpenPanel,
    hasConnection,
    showSplash,
}: AppShellProps) {
    return (
        <div className="container">
            <MenuBar onOpenPanel={onOpenPanel} hasConnection={hasConnection} />
            <ShortcutBar />

            <div className="main">
                {showSplash && (
                    <div className="splash-container">
                        <SplashScreen />
                    </div>
                )}

                {/* DataTable goes here once View panel + tableData are wired */}
                <div className="data" hidden />
            </div>
        </div>
    )
}