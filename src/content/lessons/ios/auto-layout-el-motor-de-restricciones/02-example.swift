// La forma canonica, escrita con anclas en lugar de con la API antigua
NSLayoutConstraint.activate([
    tarjeta.leadingAnchor.constraint(equalTo: guia.leadingAnchor, constant: 16),
    tarjeta.trailingAnchor.constraint(equalTo: guia.trailingAnchor, constant: -16),
    tarjeta.topAnchor.constraint(greaterThanOrEqualTo: guia.topAnchor, constant: 8),
    tarjeta.heightAnchor.constraint(equalTo: tarjeta.widthAnchor, multiplier: 0.618)
])
