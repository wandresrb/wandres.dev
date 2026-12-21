export class Sala extends DurableObject {
  async entrar(usuario: string): Promise<string[]> {
    const miembros = (await this.ctx.storage.get<string[]>("miembros")) ?? [];
    if (!miembros.includes(usuario)) miembros.push(usuario);
    await this.ctx.storage.put("miembros", miembros);
    return miembros;
  }
}
