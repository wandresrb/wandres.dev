// El nucleo del mecanismo cabe en veinte lineas
let lectorActual = null

function signal(valorInicial) {
  let valor = valorInicial
  const lectores = new Set()
  return {
    get() {
      if (lectorActual) lectores.add(lectorActual)
      return valor
    },
    set(nuevo) {
      valor = nuevo
      for (const efecto of [...lectores]) efecto()
    },
  }
}

function efecto(fn) {
  const correr = () => {
    lectorActual = correr
    fn()
    lectorActual = null
  }
  correr()
}
