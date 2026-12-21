// Paralelo: ambas queries salen a la vez, sin cascada
const producto = createAsync(() => getProducto(props.id));
const resenas = createAsync(() => getResenas(props.id));

// Dependiente: solo si el segundo necesita el resultado del primero
const relacionados = createAsync(async () => {
  const p = await getProducto(props.id);
  return getRelacionados(p.categoria);
});
