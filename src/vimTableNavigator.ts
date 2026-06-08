import { useEffect, useState, useRef } from 'react'
import { attachKeymap } from './vim/attachKeymap'
import { isTypingInFormControl } from './vim/guards'
import { tableNormalKeymap } from './vim/keymap'
import type { VimAction } from './vim/types'


type CellPosition = {
    row: number,
    col: number,
}

export function useTableNavigation(
  tableRef: React.RefObject<HTMLTableElement | null>,
  isTableReady: boolean | false,
) {
  const [activePosition, setActivePosition] = useState<CellPosition>({
    row: 0,
    col: 0,
  })
  const activePositionRef = useRef(activePosition)
  activePositionRef.current = activePosition
  useEffect(() => {
  if (!isTableReady) {
    setActivePosition({ row: 0, col: 0 })
  }
}, [isTableReady])
  useEffect(() => {
    const table = tableRef.current
    const tableBody = table?.tBodies[0]
    if (!table || !tableBody || !isTableReady ) {
      return
    }
    function move(rowDelta: number, columnDelta: number) {
      const maximumRowIndex = tableBody!.rows.length - 1
      const maximumColumnIndex = tableBody!.rows[0].cells.length - 1
      setActivePosition((currentPosition) => ({
        row: Math.max(
          0,
          Math.min(maximumRowIndex, currentPosition.row + rowDelta),
        ),
        col: Math.max(
          0,
          Math.min(maximumColumnIndex, currentPosition.col + columnDelta),
        ),
      }))
    }
    function goToLineStart() {
      setActivePosition((currentPosition) => ({
        ...currentPosition,
        col: 0,
      }))
    }
    function goToLineEnd() {
      const maximumColumnIndex = tableBody!.rows[0].cells.length - 1
      setActivePosition((currentPosition) => ({
        ...currentPosition,
        col: maximumColumnIndex,
      }))
    }
    function dispatchAction(action: VimAction) {
      switch (action.type) {
        case 'move':
          move(action.row, action.col)
          break
        case 'line-start':
          goToLineStart()
          break
        case 'line-end':
          goToLineEnd()
          break
        case 'insert-mode-start':
        case 'insert-mode-end':
          break
      }
    }
    const removeKeymapListener = attachKeymap(
      document,
      tableNormalKeymap,
      (action) => {
        dispatchAction(action)
      },
      {
        shouldIgnore: isTypingInFormControl,
      },
    )
    requestAnimationFrame(() => {
      table.focus()
    })
    return removeKeymapListener
  }, [tableRef, isTableReady])
  return {
    active: {
      row: activePosition.row,
      col: activePosition.col,
    },
  }
}