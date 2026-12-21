// CORRECTO: se exporta la fabrica, nunca la instancia
export const crearStorePeticion = () =>
  crearStore({ usuario: null, carrito: [] })

export async function manejar(peticion: Request) {
  const store = crearStorePeticion() // una instancia nueva, propia y aislada
  return renderizar(peticion, store)
}
