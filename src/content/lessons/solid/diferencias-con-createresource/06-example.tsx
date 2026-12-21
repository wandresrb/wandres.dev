// createResource: el estado se comprueba en cada punto de uso
<Show when={!usuario.loading} fallback={<Spinner />}>
  <Show when={!usuario.error} fallback={<Error err={usuario.error} />}>
    <h1>{usuario()!.nombre}</h1>
  </Show>
</Show>

// createAsync: el estado son fronteras que envuelven, no ramas que comprueban
<ErrorBoundary fallback={(err) => <Error err={err} />}>
  <Suspense fallback={<Spinner />}>
    <h1>{usuario().nombre}</h1>
  </Suspense>
</ErrorBoundary>
