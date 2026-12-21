// una frontera unica recoge lo pendiente de todo lo que hay debajo,
// sin importar cuantas derivaciones intermedias resulten ser async
<ErrorBoundary fallback={(e) => <Fallo err={e} />}>
  <Suspense fallback={<Cargando />}>
    <Panel />{/* si cualquier derivacion interior queda pendiente, cae aqui */}
  </Suspense>
</ErrorBoundary>
