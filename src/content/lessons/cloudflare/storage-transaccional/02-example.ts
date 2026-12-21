export class Contador {
  constructor(private state: DurableObjectState, private env: Env) {}

  async fetch(request: Request): Promise<Response> {
    // lee del almacen durable, no de un campo volatil
    const actual = (await this.state.storage.get<number>("n")) ?? 0;
    const siguiente = actual + 1;
    await this.state.storage.put("n", siguiente);
    return Response.json({ n: siguiente });
  }
}
