// Con signals: un mapa de pares gestionado manualmente
const registros = new Map<string, ReturnType<typeof createSignal<Registro>>>();
function marcarLeido(id: string) {
  const par = registros.get(id);
  if (!par) return;                    // cada entrada la creas y la limpias tú
  par[1]((r) => ({ ...r, leido: true }));
}
