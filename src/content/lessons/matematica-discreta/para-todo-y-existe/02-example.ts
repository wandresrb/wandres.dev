const nada: number[] = []

nada.every(x => x > 100) // true:  conjuncion sin operandos
nada.some(x => x > 100) // false: disyuncion sin operandos
nada.reduce((a, b) => a + b, 0) // 0: suma sin sumandos
nada.reduce((a, b) => a * b, 1) // 1: producto sin factores
