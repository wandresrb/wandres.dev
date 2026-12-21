// No suspende: el recurso se crea pero nadie lo lee bajo el Suspense.
const [datos] = createResource(cargar);
<Suspense fallback={<Spinner />}>
  <p>Contenido estático</p>
</Suspense>;

// Sí suspende: la lectura de datos() ocurre dentro del árbol del límite.
<Suspense fallback={<Spinner />}>
  <p>{datos()?.titulo}</p>
</Suspense>;
