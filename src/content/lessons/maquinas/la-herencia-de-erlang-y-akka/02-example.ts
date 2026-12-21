// Las tres primitivas, escritas como el protocolo minimo que son.
type Salida = { readonly tipo: 'salida'; readonly quien: Direccion; readonly motivo: unknown }

type Vigilancia = {
  enlazar(otro: Direccion): void      // bidireccional, propaga la muerte
  monitorizar(otro: Direccion): void  // unidireccional, solo notifica
  atraparSalidas(activo: boolean): void // convierte la senal en mensaje
}
