// Cota inferior del maximo: ninguna politica de reparto baja de aqui.
const peorCasoGarantizado = (n: number, k: number) => Math.ceil(n / k)
const huecoGarantizado = (n: number, k: number) => Math.floor(n / k)

peorCasoGarantizado(1000, 7)   // 143 peticiones para alguna replica
