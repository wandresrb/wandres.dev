import { createAsync, useParams } from "@solidjs/router";

function Articulo() {
  const params = useParams();
  const articulo = createAsync(() => obtenerArticulo(params.id));
  // Al navegar aquí, la página anterior permanece visible
  // mientras esta promesa resuelve; luego se conmuta entera
  return (
    <Suspense fallback={<Skeleton />}>
      <Vista datos={articulo()} />
    </Suspense>
  );
}
