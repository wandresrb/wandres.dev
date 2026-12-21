let ventana = 40
let candidatas = eventos
    .filter { $0.dispara > .now }
    .sorted { $0.dispara < $1.dispara }
    .prefix(ventana)
