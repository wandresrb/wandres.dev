// Convierte a en la siguiente permutación; devuelve false si ya era la última.
function siguiente(a: number[]): boolean {
  let i = a.length - 2
  while (i >= 0 && a[i] >= a[i + 1]) i--        // el primer descenso desde el final
  if (i < 0) return false
  let j = a.length - 1
  while (a[j] <= a[i]) j--                      // el menor de su derecha que lo supera
  ;[a[i], a[j]] = [a[j], a[i]]
  for (let l = i + 1, r = a.length - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]]
  return true
}
