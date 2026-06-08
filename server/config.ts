import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

export type ConnectionConfig = {
  id: string
  name: string
  url: string
}

export type AppConfig = {
  server: { port: number }
  defaultConnection: string
  connections: ConnectionConfig[]
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const configPath =
  process.env.DB_TUI_CONFIG ??
  path.resolve(__dirname, '../settings.yaml')

function loadConfig(): AppConfig {
  const raw = fs.readFileSync(configPath, 'utf8')
  const config = parse(raw) as AppConfig

  if (!config.connections?.length) {
    throw new Error('settings.yaml: connections must not be empty')
  }

  return config
}

export const config = loadConfig()

export function getConnection(id?: string): ConnectionConfig {
  const connectionId = id ?? config.defaultConnection
  const conn = config.connections.find((c) => c.id === connectionId)
  if (!conn) {
    throw new Error(`Unknown connection: ${connectionId}`)
  }
  return conn
}