export class Contador extends DurableObject {
  async incrementar(): Promise<number> {
    const v = (await this.ctx.storage.get<number>("v")) ?? 0;
    await this.ctx.storage.put("v", v + 1);
    return v + 1;
  }
}
