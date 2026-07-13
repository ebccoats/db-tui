export type VimAction = 
    | { type: 'move'; row: number; col: number }
    | { type: 'line-start' }
    | { type: 'line-end' }
    | { type: 'insert-mode-start' }
    | { type: 'insert-mode-end' }
    | { type: 'normal-mode' }
    | { type: 'list-up' }
    | { type: 'list-down' }
    | { type: 'list-select' }
    | { type: 'list-top' }
    | { type: 'list-bottom' }
