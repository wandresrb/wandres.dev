const tabla = {
  idle:    { FETCH: "loading" },
  loading: { RESOLVE: "success", REJECT: "error" },
  success: {},
  error:   { RETRY: "loading" },
} as const

// leer una celda = aplicar delta
function delta(estado: string, evento: string): string | undefined {
  return (tabla as any)[estado]?.[evento]   // undefined = celda vacia
}
