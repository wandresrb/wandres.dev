// React: cada cambio re-ejecuta el componente y reconcilia su arbol
function Lista({ items }) {
  const total = useMemo(() => items.reduce(suma, 0), [items]); // poda manual
  return <p>{total}</p>; // recalculado y rediferenciado en cada render
}
