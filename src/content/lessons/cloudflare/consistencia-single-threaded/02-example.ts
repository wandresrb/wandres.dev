export class Contador {
  constructor(private state: DurableObjectState, private env: Env) {}

  async incrementar(): Promise<number> {
    // sin candados, sin transaccion explicita, sin reintentos:
    // ninguna otra ejecucion toca este objeto a la vez
    const n = (await this.state.storage.get<number>("n")) ?? 0;
    const siguiente = n + 1;
    await this.state.storage.put("n", siguiente);
    return siguiente;
  }
}
