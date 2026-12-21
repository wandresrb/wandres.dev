// mal: objeto nuevo en cada llamada, la identidad nunca coincide
const { cupon, lineas } = useCarrito((s) => ({ cupon: s.cupon, lineas: s.lineas }))
