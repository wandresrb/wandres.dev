export class Sala extends DurableObject {
  async fetch(request: Request): Promise<Response> {
    const [cliente, servidor] = Object.values(new WebSocketPair());
    const usuario = new URL(request.url).searchParams.get("usuario") ?? "anonimo";

    // la plataforma se queda el socket; el objeto podra descargarse
    this.ctx.acceptWebSocket(servidor, [`usuario:${usuario}`]);
    servidor.serializeAttachment({ usuario, desde: Date.now() });

    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws: WebSocket, mensaje: string | ArrayBuffer): Promise<void> {
    const datos = ws.deserializeAttachment() as { usuario: string };
    this.difundir({ tipo: "chat", de: datos.usuario, texto: String(mensaje) });
  }

  async webSocketClose(ws: WebSocket, codigo: number, razon: string): Promise<void> {
    const datos = ws.deserializeAttachment() as { usuario: string };
    this.difundir({ tipo: "sale", usuario: datos.usuario });
  }

  async webSocketError(ws: WebSocket, error: unknown): Promise<void> {
    console.error("socket roto", error);
  }
}
