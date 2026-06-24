import { useEffect, useRef, type ReactNode } from 'react'

type PanelFrameProps = {
    id: string
    title: string
    children: ReactNode
    open?: boolean
    onClose?: () => void
}

export function PanelFrame({ id, title, children, open, onClose }: PanelFrameProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)

    // React state -> native popover (only when 'open' is passed)
    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog || open === undefined) return

        if (open) {
            if (!dialog.matches(':popover-open')) {
                dialog.showPopover()
            }
        } else if (dialog.matches(':popover-open')) {
            dialog.hidePopover()
        }
    }, [open])

    // Tell React when the user closes via ESC / light dismiss
    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog || !onClose) return

        function handleToggle(e: Event) {
            const toggle = e as ToggleEvent
            if (toggle.newState === 'closed' && open ) {
                onClose?.()
            }
        }

        dialog.addEventListener('toggle', handleToggle)
        return () => dialog.removeEventListener('toggle', handleToggle)
    }, [onClose, open])

    return (
        <dialog
            ref={dialogRef}
            id={id}
            popover="auto"
            {...{'container-' : 'fill'}}
            {...(id === 'view-select' ? {'size-' : 'full' } : {})}
            >
                <div box-="square" className="panel" shear-="top">
                    <div className="header">
                        <span>{title}</span>
                        <span>ESC</span>
                    </div>

                    {children}
                </div>
            </dialog>
    )
}