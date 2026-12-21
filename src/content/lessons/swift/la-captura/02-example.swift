func ejemplo(entrada: Int) -> () -> Int {
  let constante = 10
  var acumulado = 0

  return {
    let local = 5           // no se captura: es local al closure
    acumulado += entrada    // se capturan `entrada` y `acumulado`
    return acumulado + constante + local
  }
}
