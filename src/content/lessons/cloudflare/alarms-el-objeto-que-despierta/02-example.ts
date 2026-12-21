export class Recordatorio {
  constructor(private state: DurableObjectState, private env: Env) {}

  async programar(dentroDeMs: number, mensaje: string): Promise<void> {
    await this.state.storage.put("mensaje", mensaje);
    // citate contigo mismo en el futuro
    await this.state.storage.setAlarm(Date.now() + dentroDeMs);
  }

  // la plataforma llama a esto cuando llega la hora, aunque estuvieras dormido
  async alarm(): Promise<void> {
    const mensaje = await this.state.storage.get<string>("mensaje");
    await enviarNotificacion(mensaje ?? "");
  }
}
