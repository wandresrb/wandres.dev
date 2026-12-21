const [pendiente, iniciar] = useTransition();
const resultados = createAsync(() => buscar(consulta()));

return (
  <div classList={{ obsoleto: pendiente() }} aria-busy={pendiente()}>
    <For each={resultados.latest ?? []}>{(fila) => <Fila dato={fila} />}</For>
    <Show when={pendiente()}><span class="aviso">Actualizando…</span></Show>
  </div>
);
