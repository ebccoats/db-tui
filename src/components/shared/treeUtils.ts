export function treeBranch(index: number, total: number): string {
    if (total === 0) return ''
    return index === total - 1 ? '└── ' : '├── '
}

export function treeChildPrefix(index: number, total: number): string {
    return `   ${treeBranch(index, total)}`
}