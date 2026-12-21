// Un almacen que agrupa escrituras: la misma forma, con retardo.
const conRetardo = (base: Storage, ms = 400): Storage => {
  let pendiente: ReturnType<typeof setTimeout> | undefined
  return {
    ...base,
    setItem: (k, v) => {
      clearTimeout(pendiente)
      pendiente = setTimeout(() => base.setItem(k, v), ms)
    },
  }
}
