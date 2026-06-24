import { useEffect, useState } from 'react'
import { attachKeymap } from '../vim/attachKeymap'
import { listKeymap } from '../vim/keymap'
import type { VimAction } from '../vim/types'

type UseListNavigationOptions = {
    itemCount: number
    enabled: boolean
    onConfirm: (index: number) => void
    isItemSelectable?: (index: number) => boolean
}

function isTypingInFormControl(event: KeyboardEvent): boolean {
    const target = event.target
    if (!(target instanceof HTMLElement)) return false
    return (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable
    )
}

export function useListNavigation({
    itemCount,
    enabled,
    onConfirm,
    isItemSelectable = () => true,
}: UseListNavigationOptions) {
    const [selectedIndex, setSelectedIndex] = useState(0)


    useEffect(() => {
        setSelectedIndex(0)
    }, [itemCount])

    useEffect(() => {
        if (!enabled || itemCount === 0) return

        function dispatchAction(action: VimAction) {
            switch (action.type) {
                case 'list-down':
                    setSelectedIndex((i) => Math.min(itemCount - 1, i + 1))
                    break
                case 'list-up':
                    setSelectedIndex((i) => Math.max(0, i - 1))
                    break
                case 'list-select':
                    if (isItemSelectable(selectedIndex)) {
                        onConfirm(selectedIndex)
                    }
                    break
            }
        }

        return attachKeymap(
            document,
            listKeymap,
            (action) => dispatchAction(action),
            { shouldIgnore: isTypingInFormControl },
        )
    }, [enabled, itemCount, onConfirm, selectedIndex, isItemSelectable])

    return { selectedIndex, setSelectedIndex }
}
