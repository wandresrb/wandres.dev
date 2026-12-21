// Las dos funciones son la misma: la segunda es el contrarrecíproco escrito.
const valida = (xs: number[]) => xs.every((x) => x > 0)
const invalida = (xs: number[]) => xs.some((x) => x <= 0)
