import { Container, getContainer } from "@cloudflare/containers";

export class Render extends Container {
  defaultPort = 8080;
  sleepAfter = "10m"; // duerme el contenedor tras 10 min sin trafico
}

export default {
  async fetch(request, env) {
    // el Worker enruta a un contenedor que corre el binario pesado
    return getContainer(env.RENDER, "sesion-1").fetch(request);
  },
};
