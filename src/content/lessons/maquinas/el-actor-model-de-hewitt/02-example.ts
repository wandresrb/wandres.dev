// Designar comportamiento: el actor decide como respondera al SIGUIENTE mensaje.
// No muta memoria ajena; reemplaza su propia funcion de recepcion.
function cuentaAtras(restantes: number) {
  return (msg: { tipo: "tic" }, self: Actor) => {
    if (restantes === 0) return convertirse(self, terminado)
    console.log(restantes)
    return convertirse(self, cuentaAtras(restantes - 1))  // nuevo comportamiento
  }
}
