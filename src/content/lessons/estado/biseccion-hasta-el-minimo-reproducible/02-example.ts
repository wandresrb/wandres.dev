// Bisecar la superficie sustituyendo ramas por marcadores inertes.
export function Panel() {
  return (
    <>
      <Cabecera />
      {/* <ListaCompleja /> */}
      <Marcador texto="lista fuera" />
      <PieDePagina />
    </>
  )
}

// Bisecar el estado: mismo componente, dato reducido al minimo.
const datosMinimos = [{ id: 1, nombre: 'a', activo: false }]
