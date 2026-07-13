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
    | { type: 'view-focus-selected-pane' }
    | { type: 'view-focus-available-pane' }
    | { type: 'view-swap-up' }
    | { type: 'view-swap-down' }
    | { type: 'view-order-primary' }
    | { type: 'view-order-secondary' }
    | { type: 'activate-search' }
    | { type: 'clear-filter' }


