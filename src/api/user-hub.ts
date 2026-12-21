import { DurableObject } from "cloudflare:workers";

export type LiveMessage = { type: "progress" | "review"; at: string };

export class UserHub extends DurableObject {
  override async fetch(request: Request): Promise<Response> {
    if (request.headers.get("upgrade")?.toLowerCase() !== "websocket")
      return new Response("expected websocket", { status: 426 });
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  notify(message: LiveMessage): number {
    const sockets = this.ctx.getWebSockets();
    const data = JSON.stringify(message);
    for (const socket of sockets) {
      try {
        socket.send(data);
      } catch {
        socket.close(1011, "send failed");
      }
    }
    return sockets.length;
  }

  override async webSocketMessage() {}
}
