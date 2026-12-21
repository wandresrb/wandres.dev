const clases = { min: 26, may: 26, dig: 10 }

const validas = (largo: number) => {
  const tam = Object.values(clases)
  const alfabeto = tam.reduce((a, b) => a + b, 0)
  let total = 0n
  for (let s = 0; s < 1 << tam.length; s++) {
    const fuera = tam.filter((_, i) => s & (1 << i)).reduce((a, b) => a + b, 0)
    const signo = (s.toString(2).replace(/0/g, '').length % 2 ? -1n : 1n)
    total += signo * BigInt(alfabeto - fuera) ** BigInt(largo)
  }
  return total
}
