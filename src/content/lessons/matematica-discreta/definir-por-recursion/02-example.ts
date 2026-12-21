const sucesion = (base: number[], paso: (a: number[], i: number) => number, n: number) => {
  const a = [...base]
  for (let i = a.length; i <= n; i++) a.push(paso(a, i))
  return a
}

sucesion([0, 1], (a, i) => a[i - 1] + a[i - 2], 8) // [0,1,1,2,3,5,8,13,21]
sucesion([0], (a, i) => 2 * a[i - 1] + 1, 8)       // [0,1,3,7,15,31,63,127,255]
