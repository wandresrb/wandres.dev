<Suspense fallback={<PaginaEsqueleto />}>
  <Cabecera />
  <ErrorBoundary fallback={<RanuraCaida />}>
    <Contenido datos={datos()} /> {/* solo esta ranura se vuelve error */}
  </ErrorBoundary>
</Suspense>
