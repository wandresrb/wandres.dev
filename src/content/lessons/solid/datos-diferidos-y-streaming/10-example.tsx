<Suspense fallback={<EsqueletoResenas />}>
  <ListaResenas resenas={resenas()} />
</Suspense>
<Suspense fallback={<EsqueletoRecomendados />}>
  <Recomendados items={recomendados()} />
</Suspense>
