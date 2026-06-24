import { config } from './config'
import http from 'node:http'
import { listTables, getTable, updateCell, pingConnection } from './db'
import { readJsonBody } from './serverUtils'
import type { CellValue } from '../src/types'

const port = config.server.port 
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host}`)
  const pathname = url.pathname
  const connectionId = url.searchParams.get('connection') ?? undefined
  try {
    if (request.method === 'PATCH' && pathname.startsWith('/api/tables/')) {
      const tableName = pathname.slice('/api/tables/'.length)

      if (!tableName) {
        response.writeHead(400, { 'Content-Type' : 'application/json'})
        response.end(JSON.stringify({ error: 'Table name required '}))
        return
      }

      try {
        const body = (await readJsonBody(request)) as {
          primaryKey?: Record<string, CellValue>
          column?: string
          value?: CellValue
        }

        if (!body.primaryKey || !body.column || !('value' in body)) {
          response.writeHead(400, { 'Content-Type' : 'application/json'})
          response.end(JSON.stringify({ error: 'primaryKey, column, and value required'}))
          return
        }
        
        await updateCell(tableName, connectionId, {
          primaryKey: body.primaryKey,
          column: body.column,
          value: body.value,
        })

        response.writeHead(200, { 'Content-Type': 'application/json'})
        response.end(JSON.stringify({ ok: true}))
        return
      } catch (error) {
        if (
          error instanceof Error && 
          (error.message.startsWith('Invalid table name') ||
          error.message.startsWith('Unknown column') ||
          error.message.startsWith('Cannot update') ||
          error.message.startsWith('Missing primary key') ||
          error.message === 'Row not found')
        ) {
          response.writeHead(400, { 'Content-Type': 'application/json'})
          response.end(JSON.stringify({error: error.message}))
          return
        }
        throw error
      }
    }

    if (request.method === 'GET' && pathname === '/api/tables') {
      const tables = await listTables(connectionId)
      response.writeHead(200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(tables))
      return
    }
    
    if (request.method === 'GET' && pathname.startsWith('/api/tables/')) {
      const tableName = pathname.slice('/api/tables/'.length)

      if (!tableName) {
        response.writeHead(400, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify({ error: 'Table name required' }))
      return
      }

      try {
        const tableData = await getTable(tableName, connectionId)
        response.writeHead(200, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify(tableData))
        return
      } catch (error) {
        if (error instanceof Error && error.message.startsWith('Invalid table name')) {
          response.writeHead(400, { 'Content-Type': 'application/json' })
          response.end(JSON.stringify({ error: error.message }))
          return
        }
        throw error
      }
    }

    if (request.method === 'GET' && pathname === '/api/connections') {
      const connections = await Promise.all(
        config.connections.map(async ({ id, name }) => ({ 
          id, 
          name,
          reachable: await pingConnection(id), 
        })),
      )
      response.writeHead(200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(connections))
      return
    }

    response.writeHead(404)
    response.end('Not found')
  } catch (error) {
    console.error(error)
    response.writeHead(500, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ error: 'Server error' }))
  }
})

server.listen(port, () => {
  console.log(`API http://localhost:${port}`)
})