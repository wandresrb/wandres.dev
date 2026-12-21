var a: [Int] = []
a.append(1)          // constante amortizado
a.insert(0, at: 0)   // LINEAL: desplaza todos los elementos
a.removeFirst()      // LINEAL en Array; constante en ArraySlice
a.reserveCapacity(n) // evita las reasignaciones por crecimiento
