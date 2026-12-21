// pronto: el cero contamina el resto del cálculo y ya no se puede auditar
let media1 = (totales ?? 0) / max(cuenta ?? 1, 1)

// tarde: la ausencia se propaga y se decide una sola vez, al presentar
let media2 = totales.map { $0 / cuenta }        // Int?
let texto  = media2.map(String.init) ?? "sin datos"
