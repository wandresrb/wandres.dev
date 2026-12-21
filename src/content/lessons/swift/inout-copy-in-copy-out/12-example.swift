var v = [1, 2, 3]
// swap(&v[0], &v[1])   // ERROR: overlapping accesses to 'v'
v.swapAt(0, 1)          // la alternativa correcta
