function buscar(a: number[], x: number): number {
  let lo = 0, hi = a.length
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    if (a[mid] === x) return mid
    if (a[mid] < x) lo = mid + 1
    else hi = mid
  }
  return -1
}
