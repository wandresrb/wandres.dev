// Mal: fija la geometría a una dirección concreta
.padding(.left, 16)
.frame(maxWidth: .infinity, alignment: .init(horizontal: .leading, vertical: .center))
.offset(x: 12)

// Bien: relativo a la dirección de lectura
.padding(.leading, 16)
.frame(maxWidth: .infinity, alignment: .leading)
