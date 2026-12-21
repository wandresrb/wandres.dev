const PHI = (1 + Math.sqrt(5)) / 2
const PSI = (1 - Math.sqrt(5)) / 2
const binet = (n: number) => Math.round((PHI ** n - PSI ** n) / Math.sqrt(5))

function exacto(n: number): bigint {
  let [a, b] = [0n, 1n]
  for (let i = 0; i < n; i++) [a, b] = [b, a + b]
  return a
}

const primerFallo = Array.from({ length: 100 }, (_, n) => n)
  .find((n) => BigInt(binet(n)) !== exacto(n))
// 71
