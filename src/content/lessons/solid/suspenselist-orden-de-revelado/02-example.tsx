// Sin coordinar: cada límite aparece cuando quiere; el orden lo decide el azar.
<>
  <Suspense fallback={<Fila />}><Articulo id="a" /></Suspense>
  <Suspense fallback={<Fila />}><Articulo id="b" /></Suspense>
  <Suspense fallback={<Fila />}><Articulo id="c" /></Suspense>
</>;
