<Suspense fallback={<EsqueletoPagina />}>
  <Cabecera datos={usuario()} />
  <Suspense fallback={<EsqueletoPanel />}>
    <PanelLento datos={detalle()} />   {/* su propio límite, misma transición */}
  </Suspense>
</Suspense>
