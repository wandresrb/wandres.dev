<Suspense fallback={<EsqueletoPagina />}>
  <Cabecera />
  <Suspense fallback={<EsqueletoLista />}>
    <ListaProductos /> {/* boundary interno: fluye aparte */}
  </Suspense>
  <Suspense fallback={<EsqueletoPanel />}>
    <PanelRecomendaciones /> {/* otro boundary: su propio corte */}
  </Suspense>
</Suspense>
