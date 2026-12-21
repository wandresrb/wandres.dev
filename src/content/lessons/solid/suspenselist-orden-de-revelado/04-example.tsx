import { Suspense, SuspenseList } from "solid-js";

<SuspenseList revealOrder="forwards" tail="collapsed">
  <Suspense fallback={<Fila />}><Articulo id="a" /></Suspense>
  <Suspense fallback={<Fila />}><Articulo id="b" /></Suspense>
  <Suspense fallback={<Fila />}><Articulo id="c" /></Suspense>
</SuspenseList>;
