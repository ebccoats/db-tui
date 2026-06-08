export function isTypingInFormControl(): boolean {
    const element = document.activeElement;
    if (!element) return false;
    return (
        element instanceof HTMLInputElement || 
        element instanceof HTMLTextAreaElement || 
        element instanceof HTMLSelectElement || 
        (element as HTMLElement).isContentEditable
    )
}