<Suspense fallback={<EsqueletoPagina />}>
  <Cabecera datos={perfil()} />
  <Suspense fallback={<EsqueletoFeed />}>
    <Feed datos={feedLento()} />
  </Suspense>
</Suspense>;
