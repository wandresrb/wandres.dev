val positivos = numeros.filter(fun(n: Int): Boolean {
    if (n == 0) return false      // retorno local, sin etiqueta
    return n > 0
})
