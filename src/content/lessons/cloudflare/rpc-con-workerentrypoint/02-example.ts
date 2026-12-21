import { WorkerEntrypoint } from "cloudflare:workers";

export class AuthService extends WorkerEntrypoint<Env> {
  async verificar(token: string): Promise<{ valido: boolean; usuario?: string }> {
    const fila = await this.env.DB
      .prepare("SELECT usuario FROM sesiones WHERE token = ?")
      .bind(token)
      .first<{ usuario: string }>();
    return fila ? { valido: true, usuario: fila.usuario } : { valido: false };
  }
}

export default {
  fetch() {
    return new Response("auth service");
  },
} satisfies ExportedHandler<Env>;
