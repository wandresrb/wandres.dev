// Un limite de error sobre el Suspense captura el chunk que no llega
<ErrorBoundary fallback={<Reintentar onRetry={recargar} />}>
  <Suspense fallback={<Esqueleto alto={480} />}>
    <Editor />
  </Suspense>
</ErrorBoundary>
