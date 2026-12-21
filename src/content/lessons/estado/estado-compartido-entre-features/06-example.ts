// copia peligrosa: dos representaciones vivas del mismo hecho
estadoGlobal.precioActual = catalogo.precio(sku)   // diverge en cuanto cambie

// captura legitima: el hecho ocurrido no vuelve a cambiar
const linea = { sku, cantidad, precioConfirmado: catalogo.precio(sku) }
// no es duplicacion de estado: es un dato historico con dueno propio
