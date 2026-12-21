const persistir = (s: Estado) => ({
  carrito: s.carrito,   // intencion del usuario -> se guarda
  tema: s.tema          // intencion del usuario -> se guarda
  // catalogo, perfil    -> del servidor -> refetch
  // total, numArticulos -> derivados -> recalcular
  // token               -> secreto -> cookie httpOnly
  // menuAbierto          -> efimero -> descartar
})
