let n = 1234567.891

print(n.formatted())
print(n.formatted(.number.precision(.fractionLength(2))))
print(n.formatted(.number.grouping(.never)))
print(n.formatted(.percent))
print(n.formatted(.currency(code: "EUR")))

// El estilo es un valor: se puede guardar y reutilizar
let precio = FloatingPointFormatStyle<Double>.Currency(code: "EUR")
  .precision(.fractionLength(2))
print(n.formatted(precio))
