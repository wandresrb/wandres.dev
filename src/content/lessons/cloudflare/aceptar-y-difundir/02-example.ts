type Sesion = { usuario: string; desde: number };

export class Sala extends DurableObject {
  private sesiones = new Map<WebSocket, Sesion>();

  async fetch(request: Request): Promise<Response> {
    const [cliente, servidor] = Object.values(new WebSocketPair());
    const usuario = new URL(request.url).searchParams.get("usuario") ?? "anonimo";

    servidor.accept();
    this.sesiones.set(servidor, { usuario, desde: Date.now() });

    servidor.addEventListener("message", (evento) => {
      this.difundir({ tipo: "chat", de: usuario, texto: String(evento.data) });
    });
    servidor.addEventListener("close", () => this.salir(servidor));
    servidor.addEventListener("error", () => this.salir(servidor));

    this.difundir({ tipo: "entra", usuario }, servidor);
    return new Response(null, { status: 101, webSocket: cliente });
  }
}
