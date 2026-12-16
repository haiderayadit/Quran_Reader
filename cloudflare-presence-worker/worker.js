/* Quran Reader: live connected WebSocket sessions, without user identifiers. */
const ALLOWED_ORIGINS = new Set(['https://haiderayadit.github.io']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/presence' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Not found', { status: 404 });
    }
    if (!ALLOWED_ORIGINS.has(request.headers.get('Origin'))) {
      return new Response('Forbidden origin', { status: 403 });
    }
    const id = env.PRESENCE.idFromName('quran-reader-global');
    return env.PRESENCE.get(id).fetch(request);
  }
};
export class PresenceRoom {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async fetch(request) {
    const pair = new WebSocketPair();
    const client = pair[0], server = pair[1];
    this.ctx.acceptWebSocket(server);
    this.broadcast();
    return new Response(null, { status: 101, webSocket: client });
  }
  broadcast() {
    const sockets = this.ctx.getWebSockets();
    const message = JSON.stringify({ type: 'count', count: sockets.length });
    for (const socket of sockets) {
      try { socket.send(message); } catch { /* socket closing */ }
    }
  }
  webSocketMessage(socket, message) {
    if (message === 'ping') {
      try { socket.send(JSON.stringify({ type: 'count', count: this.ctx.getWebSockets().length })); } catch {}
    }
  }
  webSocketClose() { this.broadcast(); }
  webSocketError() { this.broadcast(); }
}
