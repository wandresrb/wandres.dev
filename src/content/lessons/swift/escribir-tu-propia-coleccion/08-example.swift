let l = Lista([3, 1, 4, 1, 5])
print(l.count)                     // 5, calculado recorriendo
print(l.map { $0 * 2 })            // [6, 2, 8, 2, 10]
print(l.sorted())                  // [1, 1, 3, 4, 5]
print(l.contains(4))               // true
print(Array(l.prefix(2)))          // [3, 1]
