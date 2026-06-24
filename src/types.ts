export type CellValue =
  | string
  | number
  | boolean
  | null

  export type Row = Record<string, CellValue>

  export type ColumnKind = 
    | 'text'
    | 'integer'
    | 'numeric'
    | 'boolean'
    | 'timestamp'
    | 'json'
    | 'unknown'

  export type ColumnMeta = {
    name: string
    kind: ColumnKind
    nullable: boolean
  }

  export type TableResult = {
    table: string
    columns: ColumnMeta[]
    primaryKey: string[]
    rows: Row[]
  }

  export type ConnectionSummary = {
    id: string
    name: string
    reachable: boolean
  }