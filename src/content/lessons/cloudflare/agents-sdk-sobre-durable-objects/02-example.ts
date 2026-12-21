import { Agent, routeAgentRequest } from "agents";

type Estado = { turnos: number; euros: number };

export class AgenteSoporte extends Agent<Env, Estado> {
  initialState: Estado = { turnos: 0, euros: 0 };

  async onStart() {
    this.sql`CREATE TABLE IF NOT EXISTS notas (id TEXT PRIMARY KEY, texto TEXT)`;
  }

  async onMessage(conexion: Connection, mensaje: string) {
    const respuesta = await this.pensar(mensaje);
    this.setState({ ...this.state, turnos: this.state.turnos + 1 });
    conexion.send(respuesta);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (
      (await routeAgentRequest(request, env)) ??
      new Response("No encontrado", { status: 404 })
    );
  },
};
