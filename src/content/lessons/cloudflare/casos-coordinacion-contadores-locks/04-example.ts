export class Inventario extends DurableObject {
  async reservar(n: number): Promise<boolean> {
    const libres = (await this.ctx.storage.get<number>("libres")) ?? 0;
    if (libres < n) return false;
    await this.ctx.storage.put("libres", libres - n);
    return true;
  }
}
