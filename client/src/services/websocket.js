const WS_URL =
  import.meta.env.VITE_WS_URL || 'ws://localhost:5000/ws'

export function createSocket() {
  return new WebSocket(WS_URL)
}