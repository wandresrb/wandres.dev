function Resultados() {
  const [q, setQ] = createSignal("");
  const [resultados] = createResource(q, buscar);
  // 'latest' mantiene la lista anterior visible mientras llega la nueva busqueda
  return (
    <ul classList={{ atenuado: resultados.loading }}>
      <For each={resultados.latest ?? []}>
        {(r) => <li>{r.titulo}</li>}
      </For>
    </ul>
  );
}
