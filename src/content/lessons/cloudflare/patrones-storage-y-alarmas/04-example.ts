export class ColaTareas {
  constructor(private state: DurableObjectState, private env: Env) {}

  async encolar(tarea: Tarea): Promise<void> {
    const clave = `t:${Date.now()}:${crypto.randomUUID()}`;
    await this.state.storage.put(clave, tarea);
    // si no hay alarma pendiente, programa el drenaje
    if ((await this.state.storage.getAlarm()) === null) {
      await this.state.storage.setAlarm(Date.now() + 1_000);
    }
  }

  async alarm(): Promise<void> {
    const lote = await this.state.storage.list<Tarea>({ prefix: "t:", limit: 50 });
    for (const [clave, tarea] of lote) {
      await procesar(tarea);
      await this.state.storage.delete(clave);
    }
    // si queda trabajo, vuelve a citarse
    if ((await this.state.storage.list({ prefix: "t:", limit: 1 })).size > 0) {
      await this.state.storage.setAlarm(Date.now() + 1_000);
    }
  }
}
