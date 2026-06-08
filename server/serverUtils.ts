import { ColumnKind } from '../src/types'

export function mapColumnKind(dataType: string, udtName: string): ColumnKind {
    if (dataType === 'boolean') return 'boolean'
    if (['integer', 'bigint', 'smallint'].includes(dataType)) return 'integer'
    if (['numeric', 'real', 'double precision'].includes(dataType)) return 'numeric'
    if (dataType.includes('timestamp') || dataType === 'date') return 'timestamp'
    if (udtName === 'json' || udtName === 'jsonb') return 'json'
    if (['text', 'character varying', 'character'].includes(dataType)) return 'text'
    return 'unknown'
}

export function quoteIdent(name: string): string {
    return `"${name}"`
}