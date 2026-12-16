/* Cloudflare Durable Object: current WebSocket sessions only. No persistent visitor identifiers. */
const ALLOWED_ORIGIN='https://haiderayadit.github.io';
export default {
 async fetch(request,env){
  const url=new URL(request.url);const origin=request.headers.get('Origin');
  if(url.pathname!=='/presence'||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('Not found',{status:404});
  if(origin!==ALLOWED_ORIGIN)return new Response('Forbidden origin',{status:403});
  return env.PRESENCE.get(env.PRESENCE.idFromName('quran-reader-global')).fetch(request);
 }
};
export class PresenceRoom {
 constructor(ctx,env){this.ctx=ctx;this.env=env;}
 async fetch(request){
  const pair=new WebSocketPair();const client=pair[0],server=pair[1];this.ctx.acceptWebSocket(server);
  this.broadcast();return new Response(null,{status:101,webSocket:client});
 }
 broadcast(){const sockets=this.ctx.getWebSockets();const payload=JSON.stringify({type:'count',count:sockets.length});for(const socket of sockets){try{socket.send(payload);}catch{}}}
 webSocketMessage(socket,msg){if(msg==='ping')socket.send(JSON.stringify({type:'count',count:this.ctx.getWebSockets().length}));}
 webSocketClose(){this.broadcast();}
 webSocketError(){this.broadcast();}
}
