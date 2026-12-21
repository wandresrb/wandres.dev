let s = "Hola 🚀 mundo"

// De un rango de Swift a NSRange y vuelta, sin aritmetica manual
if let rango = s.range(of: "mundo") {
  let ns = NSRange(rango, in: s)
  if let devuelta = Range(ns, in: s) {
    print(s[devuelta])           // mundo
  }
}
