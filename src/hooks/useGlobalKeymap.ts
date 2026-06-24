import { useEffect } from 'react'
import type { PanelId } from '../App'

type Options = {
    enabled: boolean
    onOpenPanel: (id: PanelId) => void
    hasConnection: boolean
    hasTable: boolean
}

export function useGlobalKeymap({
    enabled,
    onOpenPanel,
    hasConnection,
    hasTable,
}: Options) {
    useEffect(() => {
        if (!enabled) return

        function handler(event: KeyboardEvent) {
            const target = event.target
            if (
                target instanceof HTMLInputElement || 
                target instanceof HTMLTextAreaElement
            ) { 
                return
            }

            // Temporary: plain keys until leader-key sequence is built
            if (event.key === 'd') {
                event.preventDefault()
                onOpenPanel('database-select')
            }
            if (event.key === 't' && hasConnection) {
                event.preventDefault()
                onOpenPanel('table-select')
            }
            if (event.key === 'v' && hasTable) {
                event.preventDefault()
                onOpenPanel('view-select')
            }
            if (event.key === 'h') {
                event.preventDefault()
                onOpenPanel('help-select')
            }
        }

        document.addEventListener('keydown', handler, true)
        return () => document.removeEventListener('keydown', handler, true)
    }, [enabled, onOpenPanel, hasConnection, hasTable])
}