const [datos] = createResource(consulta, buscar);

// datos()        -> suspende si está pendiente (lo atrapa Suspense)
// datos.latest   -> el último valor resuelto, sin suspender

<ul classList={{ obsoleto: datos.loading }}>
  <For each={datos.latest ?? []}>
    {(x) => <li>{x.titulo}</li>}
  </For>
</ul>
