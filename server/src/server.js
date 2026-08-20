require('dotenv').config()

const http = require('http')
const WebSocket = require('ws')

const app = require('./app')
const setupCallSocket = require('./websocket/call.socket')

const PORT = process.env.PORT || 5000

const server = http.createServer(app)

const wss = new WebSocket.Server({
  server,
  path: '/ws',
})

setupCallSocket(wss)

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`WebSocket running on ws://localhost:${PORT}/ws`)
})