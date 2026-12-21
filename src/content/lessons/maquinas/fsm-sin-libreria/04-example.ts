const maquina = {
  inicial: "idle" as const,
  estados: {
    idle:    { on: { FETCH: "loading" } },
    loading: { on: { RESOLVE: "success", REJECT: "error" }, entry: () => log("cargando...") },
    success: { on: {} },
    error:   { on: { RETRY: "loading" } },
  },
}

function enviar(estado: string, tipo: string) {
  const destino = maquina.estados[estado]?.on?.[tipo] ?? estado   // sin transicion = quieto
  if (destino !== estado) maquina.estados[destino]?.entry?.()      // accion de entrada estilo Moore
  return destino
}
