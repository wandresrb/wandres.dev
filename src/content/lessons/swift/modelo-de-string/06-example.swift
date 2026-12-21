let a = "café"
let b = "cafe\u{0301}"

print(a == b)                  // true
print(a.utf8.count, b.utf8.count)   // 5 6

var indice: [String: Int] = [:]
indice[a] = 1
print(indice[b] ?? 0)          // 1, la misma clave

// La comparacion binaria hay que pedirla explicitamente
print(Array(a.utf8) == Array(b.utf8))   // false
