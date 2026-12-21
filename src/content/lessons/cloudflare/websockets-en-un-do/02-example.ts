export class Sala extends DurableObject {
  async fetch(request: Request): Promise<Response> {
    const par = new WebSocketPair();
    const [cliente, servidor] = Object.values(par);
    servidor.accept();
    return new Response(null, { status: 101, webSocket: cliente });
  }
}
