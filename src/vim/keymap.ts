import type { VimAction } from './types'

export type KeyMap = Record<string, VimAction>

function bind(keys: string[], action: VimAction): KeyMap {
    return Object.fromEntries(keys.map((k) => [k, action]))
}

export const tableNormalKeymap: KeyMap = {
    ...bind(['j', 'ArrowDown'], {type: 'move', row: 1, col: 0 }),
    ...bind(['k', 'ArrowUp'], {type: 'move', row: -1, col: 0 }),
    ...bind(['h', 'ArrowLeft'], {type: 'move', row: 0, col: -1 }),
    ...bind(['l', 'ArrowRight'], {type: 'move', row: 0, col: 1 }),
    '0': { type: 'line-start' },
    '$': { type: 'line-end' },
    'A': { type: 'insert-mode-end'},
    'I': { type: 'insert-mode-start'},
}

export const tableInsertKeymap: KeyMap = {
    'Escape': { type: 'normal-mode'},
}

export const listKeymap: KeyMap = {
    ...bind(['j', 'ArrowDown'], { type: 'list-down' }),
    ...bind(['k', 'ArrowUp'], { type: 'list-up' }),
    'G': { type: 'list-bottom' },
    Enter: { type: 'list-select' },
}

// export const viewPanelKeymap: KeyMap = {
//     ...bind(['j', 'ArrowDown'], { type: 'list-down' }),
//     ...bind(['k', 'ArrowUp'], { type: 'list-up' }),
//     '<': { type: 'swap-up' },
//     '>': { type: 'swap-down' },
//     '/': { type: 'activate-search' },
//     '1': { type: 'order-primary' },
//     '2': { type: 'order-secondary' },
//     'Enter': { type: 'push-item' },
//     'G': { type: 'list-bottom' },
//     ...bind(['k', 'ArrowUp'], { type: 'list-up' }),
// }

export function resolveAction(key:string, map:KeyMap): VimAction | undefined {
    return map[key]
}
