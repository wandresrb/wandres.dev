// bajo SSR, esta frontera fluye en streaming: el resto de la pagina
// se envia ya, y el panel llega cuando su dato resuelve
<Suspense fallback={<Cargando />}>
  <PanelDeDatos />
</Suspense>
