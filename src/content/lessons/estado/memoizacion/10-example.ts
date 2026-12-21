// Solid: una igualdad a medida corta la propagacion cuando el valor no cambia de verdad
const resumen = createMemo(
  () => derivar(fuente()),
  undefined,
  { equals: (a, b) => a.clave === b.clave } // compara por contenido, no por referencia
);
