export class MetricasProyecto {
  constructor(private state: DurableObjectState, private env: Env) {
    this.state.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS buffer (evento TEXT, ts INTEGER)",
    );
  }

  async registrar(evento: string): Promise<void> {
    this.state.storage.sql.exec("INSERT INTO buffer VALUES (?, ?)", evento, Date.now());
    // programa el volcado solo si no hay uno ya pendiente
    if ((await this.state.storage.getAlarm()) === null) {
      await this.state.storage.setAlarm(Date.now() + 10_000);
    }
  }

  async alarm(): Promise<void> {
    const filas = this.state.storage.sql.exec("SELECT evento, ts FROM buffer").toArray();
    if (filas.length === 0) return;
    await this.env.DESTINO.enviarLote(filas);   // un solo viaje externo por lote
    this.state.storage.sql.exec("DELETE FROM buffer");
  }
}
