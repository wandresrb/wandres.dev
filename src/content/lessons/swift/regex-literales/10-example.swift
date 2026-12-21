let registro = "info: ok\nerror: fallo\ninfo: listo"
let porLinea = /^(\w+): (.+)$/.anchorsMatchLineEndings()

for m in registro.matches(of: porLinea) {
  print(m.1, m.2)
}
