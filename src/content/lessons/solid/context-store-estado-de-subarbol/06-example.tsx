function ResumenCarrito() {
  const [carrito, { vaciar }] = useCarrito();
  return (
    <div>
      <span>Artículos: {carrito.lineas.length}</span>
      <button onClick={vaciar}>Vaciar</button>
    </div>
  );
}
