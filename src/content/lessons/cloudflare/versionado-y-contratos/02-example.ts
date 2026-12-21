// PRODUCTOR v1: el contrato original
export class Catalogo extends WorkerEntrypoint<Env> {
  async ficha(id: string): Promise<{ nombre: string; precio: number }> {
    return await cargar(this.env, id);
  }
}
