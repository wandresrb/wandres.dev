// forma conceptual del nodo owner en el runtime de Solid
interface Owner {
  owned: Computation[] | null;              // computaciones creadas aqui dentro
  cleanups: (() => void)[] | null;          // limpiezas registradas con onCleanup
  owner: Owner | null;                      // el owner padre
  context: Record<symbol, unknown> | null;  // valores de contexto heredados
}
