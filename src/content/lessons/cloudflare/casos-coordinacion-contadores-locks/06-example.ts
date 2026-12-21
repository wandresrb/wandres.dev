const CAP = 100;      // fichas maximas
const TASA = 0.001;   // fichas por milisegundo

export class Limite extends DurableObject {
  async permitir(coste: number): Promise<boolean> {
    const ahora = Date.now();
    const b = (await this.ctx.storage.get<{ f: number; t: number }>("b")) ??
      { f: CAP, t: ahora };
    b.f = Math.min(CAP, b.f + (ahora - b.t) * TASA);
    b.t = ahora;
    const ok = b.f >= coste;
    if (ok) b.f -= coste;
    await this.ctx.storage.put("b", b);
    return ok;
  }
}
