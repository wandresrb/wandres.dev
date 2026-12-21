export class Contador extends DurableObject {
  // este metodo se ejecuta en un turno exclusivo: nadie mas toca el estado
  async incrementar(cantidad: number): Promise<number> {
    const actual = (await this.ctx.storage.get<number>('total')) ?? 0;
    const siguiente = actual + cantidad;
    await this.ctx.storage.put('total', siguiente);
    return siguiente;
  }
}

// desde el Worker: la identidad se deriva del nombre natural de la entidad
const id = env.CONTADOR.idFromName(`producto:${productoId}`);
const stub = env.CONTADOR.get(id);
const total = await stub.incrementar(1);
