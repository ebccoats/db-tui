import type { VimAction } from './types'
import type { KeyMap } from './keymap'
import { resolveAction } from './keymap'

type Dispatch = (action: VimAction, event: KeyboardEvent) => void;

type Options = {
    shouldIgnore?: (event: KeyboardEvent) => boolean;
    useCapture?: boolean
}

export function attachKeymap(
    target: EventTarget,
    map: KeyMap,
    dispatch: Dispatch,
    options: Options = {},
): () => void {
    const { shouldIgnore = () => false, useCapture = true } = options

    const handler = (event: KeyboardEvent) => {
        if (shouldIgnore(event)) return

        const action = resolveAction(event.key, map)
        if (!action) return

        event.preventDefault()
        dispatch(action, event)
    }

    target.addEventListener('keydown', handler, useCapture)
    return () => target.removeEventListener('keydown', handler, useCapture);
}