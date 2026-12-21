function contiene(a: number[], x: number): boolean {
  let lo = 0, hi = a.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (a[mid] === x) return true
    if (a[mid] < x) lo = mid       // deberia ser mid + 1
    else hi = mid - 1
  }
  return false
}
