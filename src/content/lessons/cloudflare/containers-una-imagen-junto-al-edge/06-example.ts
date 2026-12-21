import { Container, getContainer } from "@cloudflare/containers";

export class RenderContainer extends Container {
  defaultPort = 8080;   // el puerto que expone tu imagen
  sleepAfter = "10m";   // dormir tras 10 min sin peticiones
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // una instancia por proyecto: enrutado pegajoso por id
    const instancia = getContainer(env.RENDER, "proyecto-42");
    return instancia.fetch(request);
  },
};
