const off = useCarrito.subscribe(
  (s) => s.cupon,
  (nuevo, anterior) => registrarAnalitica(anterior, nuevo),
  { equalityFn: Object.is, fireImmediately: false },
)
