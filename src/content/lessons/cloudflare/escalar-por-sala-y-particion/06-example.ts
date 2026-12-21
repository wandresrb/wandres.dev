const FRAGMENTOS = 16;

function fragmentoDe(usuario: string, sala: string): string {
  const h = [...usuario].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  return `sala:${sala}:frag:${Math.abs(h) % FRAGMENTOS}`;
}

// en el coordinador: un envio por fragmento, no uno por cliente
async difundirEnArbol(mensaje: unknown, sala: string): Promise<void> {
  const trabajos = [];
  for (let i = 0; i < FRAGMENTOS; i++) {
    const id = this.env.FRAGMENTO.idFromName(`sala:${sala}:frag:${i}`);
    trabajos.push(this.env.FRAGMENTO.get(id).difundirLocal(mensaje));
  }
  await Promise.all(trabajos);
}
