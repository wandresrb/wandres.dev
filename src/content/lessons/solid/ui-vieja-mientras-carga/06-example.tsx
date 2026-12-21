function Paginada() {
  const [pagina, setPagina] = createSignal(1);
  const [datos] = createResource(pagina, buscarPagina);
  const siguiente = () => startTransition(() => setPagina((p) => p + 1));

  return (
    <>
      <ul classList={{ obsoleto: datos.loading }}>
        <For each={datos.latest ?? []}>{(x) => <li>{x.titulo}</li>}</For>
      </ul>
      <button onClick={siguiente} disabled={datos.loading}>Siguiente</button>
    </>
  );
}
