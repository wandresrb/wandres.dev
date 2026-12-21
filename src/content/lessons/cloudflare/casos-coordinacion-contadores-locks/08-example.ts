export class Cerrojo extends DurableObject {
  async tomar(quien: string, ttlMs: number): Promise<boolean> {
    const ahora = Date.now();
    const d = await this.ctx.storage.get<{ due: string; hasta: number }>("d");
    if (d && d.hasta > ahora && d.due !== quien) return false;
    await this.ctx.storage.put("d", { due: quien, hasta: ahora + ttlMs });
    return true;
  }
}
