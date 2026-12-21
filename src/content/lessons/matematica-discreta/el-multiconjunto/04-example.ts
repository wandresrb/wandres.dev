const bolsa = (s: string) => {
  const b: Bolsa = new Map()
  for (const c of s) anadir(b, c)
  return b
}

iguales(bolsa('roma'), bolsa('amor'))   // true
