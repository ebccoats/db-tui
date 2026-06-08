import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import http from 'node:http'
import { getAllRows } from './db.js'
const port = Number(process.env.PORT ?? 3001)
const server = http.createServer(async (request, response) => {
  try {
    if (request.url === '/api/rows' && request.method === 'GET') {
      const rows = await getAllRows()
      response.writeHead(200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(rows))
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