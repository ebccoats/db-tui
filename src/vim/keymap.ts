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
}

export function resolveAction(key:string, map:KeyMap): VimAction | undefined {
    return map[key]
}