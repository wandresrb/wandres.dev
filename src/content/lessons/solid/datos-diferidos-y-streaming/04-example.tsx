import { Suspense } from "solid-js";

function Detalle() {
  const producto = createAsync(() => getProducto(id), { deferStream: true });
  const resenas = createAsync(() => getResenas(id));
  return (
    <>
      {/* critico: bloquea el HTML inicial, llega en el primer flush */}
      <h1>{producto()?.nombre}</h1>
      <p>{producto()?.precio}</p>

      {/* diferido: se emite como fallback y se transmite al resolver */}
      <Suspense fallback={<EsqueletoResenas />}>
        <ListaResenas resenas={resenas()} />
      </Suspense>
    </>
  );
}
