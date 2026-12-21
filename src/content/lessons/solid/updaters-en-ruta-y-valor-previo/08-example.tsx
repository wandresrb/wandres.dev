const [estado, setEstado] = createStore({
  carrito: { total: 0, lineas: { impuesto: 0 } },
});

setEstado("carrito", "total", (t) => t + 9.99);
setEstado("carrito", "lineas", "impuesto", (i) => +(i * 1.21).toFixed(2));
