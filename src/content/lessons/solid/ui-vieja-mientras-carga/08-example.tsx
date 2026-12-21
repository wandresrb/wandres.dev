<ErrorBoundary fallback={(e) => <Aviso error={e} />}>
  <Suspense fallback={<Skeleton />}>
    <Ficha datos={usuario()} />
  </Suspense>
</ErrorBoundary>
