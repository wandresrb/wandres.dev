infix operator **: PotenciaPrecedence          // potencia
prefix operator √                              // raiz cuadrada
postfix operator %%                            // porcentaje

func ** (base: Double, exponente: Double) -> Double {
    pow(base, exponente)
}

prefix func √ (valor: Double) -> Double {
    valor.squareRoot()
}

postfix func %% (valor: Double) -> Double {
    valor / 100
}

let area = √16 + 2 ** 3 + 50%%       // 4 + 8 + 0.5
