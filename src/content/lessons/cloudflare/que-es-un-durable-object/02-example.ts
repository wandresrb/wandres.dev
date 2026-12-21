import { DurableObject } from "cloudflare:workers";

export class Contador extends DurableObject {
  async incrementar(): Promise<number> {
    const actual = (await this.ctx.storage.get<number>("v")) ?? 0;
    const nuevo = actual + 1;
    await this.ctx.storage.put("v", nuevo);
    return nuevo;
  }
}
