export class Cuota extends DurableObject {
  async consumir(limite: number, ventanaMs: number): Promise<boolean> {
    const ahora = Date.now();
    const s = (await this.ctx.storage.get<{ inicio: number; usos: number }>('v'))
      ?? { inicio: ahora, usos: 0 };

    if (ahora - s.inicio >= ventanaMs) { s.inicio = ahora; s.usos = 0; }
    if (s.usos >= limite) return false;

    s.usos += 1;
    await this.ctx.storage.put('v', s);
    return true; // decision tomada dentro de un turno exclusivo
  }
}
