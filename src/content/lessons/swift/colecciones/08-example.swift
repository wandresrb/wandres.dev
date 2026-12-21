var etiquetas: Set<String> = ["swift", "ios", "swift"]
print(etiquetas.count)          // 2 — el duplicado se ignora
etiquetas.insert("swiftui")
print(etiquetas.contains("ios")) // true

// operaciones de conjuntos
let a: Set = [1, 2, 3]
let b: Set = [3, 4, 5]
print(a.intersection(b))        // {3}
print(a.union(b))               // {1,2,3,4,5}
