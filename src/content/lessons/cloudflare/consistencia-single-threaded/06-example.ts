async reservarAsiento(asiento: string, usuario: string): Promise<boolean> {
  const dueno = await this.state.storage.get<string>(`asiento:${asiento}`);
  if (dueno) return false;          // ya estaba tomado
  await this.state.storage.put(`asiento:${asiento}`, usuario);
  return true;                      // aqui no cabe ninguna carrera
}
