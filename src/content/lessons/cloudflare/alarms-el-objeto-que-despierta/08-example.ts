export class Carrito {
  constructor(private state: DurableObjectState, private env: Env) {}

  async agregar(item: Item): Promise<void> {
    const items = (await this.state.storage.get<Item[]>("items")) ?? [];
    items.push(item);
    await this.state.storage.put("items", items);
    // reinicia el reloj de abandono: una hora desde el ultimo cambio
    await this.state.storage.setAlarm(Date.now() + 60 * 60 * 1000);
  }

  async alarm(): Promise<void> {
    const items = (await this.state.storage.get<Item[]>("items")) ?? [];
    if (items.length > 0) await recordarCarritoAbandonado(items);
  }
}
