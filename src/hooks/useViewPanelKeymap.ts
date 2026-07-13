import { useEffect } from 'react'
import { attachKeymap } from '../vim/attachKeymap'
import { viewPanelKeymap } from '../vim/keymap'
import type { VimAction } from '../vim/types'

type Options = {
    enabled: boolean
    focusedPane: 'selected' | 'available'
    onFocusSelected: () => void
    onFocusAvailable: () => void
    onSwapUp: () => void
    onSwapDown: () => void
    onActivateSearch: () => void
    onOrderPrimary: () => void
    onOrderSecondary: () => void
}

export function useViewPanelKeymap({
    enabled,
    focusedPane,
    onFocusSelected,
    onFocusAvailable,
    onActivateSearch,
    onSwapUp,
    onSwapDown,
    onOrderPrimary,
    onOrderSecondary,
}: Options) {
    useEffect(() => {
        if (!enabled) return

        function dispatch(action: VimAction) {
            switch (action.type) {
                case 'view-focus-selected-pane':
                    onFocusSelected()
                    break
                case 'view-focus-available-pane':
                    onFocusAvailable()
                    break
                case 'activate-search':
                    onActivateSearch()
                    break
                case 'view-swap-up':
                case 'view-swap-down':
                case 'view-order-primary':
                case 'view-order-secondary':
                    if (focusedPane !== 'selected') return
                    if (action.type === 'view-swap-up') onSwapUp()
                    if (action.type === 'view-swap-down') onSwapDown()
                    if (action.type === 'view-order-primary') onOrderPrimary()
                    if (action.type === 'view-order-secondary') onOrderSecondary()
                    break
            }
        }

        return attachKeymap(document, viewPanelKeymap, dispatch, {
            shouldIgnore: (event) =>
                event.target instanceof HTMLInputElement ||
                event.target instanceof HTMLTextAreaElement,
        })
    }, [
        enabled, 
        focusedPane, 
        onFocusSelected,
        onFocusAvailable,
        onActivateSearch,
        onSwapUp,
        onSwapDown,
        onOrderPrimary,
        onOrderSecondary,
        ])
}
