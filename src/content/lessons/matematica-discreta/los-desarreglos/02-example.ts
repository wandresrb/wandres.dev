const desarreglos = (n: number) => {
  if (n < 2) return n === 0 ? 1 : 0
  let [dosAtras, unoAtras] = [1, 0]
  for (let k = 2; k <= n; k++) [dosAtras, unoAtras] = [unoAtras, (k - 1) * (unoAtras + dosAtras)]
  return unoAtras
}
