async alarm(): Promise<void> {
  await this.hacerTrabajoPeriodico();

  const activo = (await this.state.storage.get<boolean>("activo")) ?? true;
  if (activo) {
    // vuelve a citarse: un latido cada minuto
    await this.state.storage.setAlarm(Date.now() + 60_000);
  }
  // si no se reprograma, el objeto vuelve a dormir sin gastar nada
}
