// Se vuelve a renderizar en CADA cambio de subestado:
const valor = useSelector(actor, (s) => s.value)

// Se vuelve a renderizar solo al entrar o salir del compuesto:
const enPago = useSelector(actor, (s) => s.matches('pago'))
