let linea = "temp=21.5C hum=48%"
let par = /(\w+)=([\d.]+)/

for m in linea.matches(of: par) {
  print(m.1, m.2)               // temp 21.5 y luego hum 48
}

print("21.5".wholeMatch(of: /[\d.]+/) != nil)     // true
print(linea.firstMatch(of: par)?.1 ?? "")          // temp

// Reemplazo con acceso a la coincidencia
let anonimo = linea.replacing(par) { m in "\(m.1)=oculto" }

// Trocear por patron en lugar de por separador fijo
let trozos = "a1b22c333".split(separator: /\d+/)   // [a, b, c]
