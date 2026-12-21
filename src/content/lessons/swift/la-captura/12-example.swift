var acciones: [() -> Void] = []

for i in 1...3 {
  acciones.append { print(i) }      // 1, 2, 3
}

var j = 0
for _ in 1...3 {
  j += 1
  acciones.append { print(j) }      // 3, 3, 3
}
