// selectores compartidos: la forma del store queda encapsulada en un modulo
export const selLineas = (s: Carrito) => s.lineas
export const selCupon = (s: Carrito) => s.cupon
export const selLineaPorSku = (sku: string) => (s: Carrito) =>
  s.lineas.find((l) => l.sku === sku)
