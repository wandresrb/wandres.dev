// PRODUCTOR v2: evolucion ADITIVA y compatible
export class Catalogo extends WorkerEntrypoint<Env> {
  // 'moneda' es un parametro nuevo, pero OPCIONAL
  // 'stock' es un campo nuevo del retorno: el consumidor viejo lo ignora
  async ficha(id: string, moneda?: string): Promise<{
    nombre: string;
    precio: number;
    stock: number;
  }> {
    return await cargar(this.env, id, moneda);
  }
}
