type Par = `${string}|${string}`
const sigue = new Set<Par>(['ana|bruno', 'ana|carla', 'bruno|carla'])
const relaciona = (a: string, b: string) => sigue.has(`${a}|${b}`)
