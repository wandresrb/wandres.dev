function conectar(sala: string, espera = 500): void {
  const ws = new WebSocket(`wss://ejemplo.dev/sala?sala=${sala}`);

  ws.addEventListener("open", () => {
    espera = 500;                                   // reinicia el retroceso
    ws.send(JSON.stringify({ tipo: "sincronizar", desde: ultimoTs }));
  });

  ws.addEventListener("message", (e) => pintar(JSON.parse(e.data)));

  ws.addEventListener("close", () => {
    const azar = Math.random() * 300;               // evita la estampida
    setTimeout(() => conectar(sala, Math.min(espera * 2, 15_000)), espera + azar);
  });
}
