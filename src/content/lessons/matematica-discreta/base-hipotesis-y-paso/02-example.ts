// La plantilla, comprobada numericamente. Un verde aqui no demuestra nada:
// orienta antes de escribir el algebra, que es lo unico que demuestra.
const cerrada = (n: number) => (n * (n + 1)) / 2

const base = cerrada(1) === 1
const paso = [...Array(1000).keys()].every(k => cerrada(k) + (k + 1) === cerrada(k + 1))
