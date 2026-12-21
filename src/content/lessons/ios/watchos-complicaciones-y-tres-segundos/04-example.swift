@State private var minutos: Int = 5
@FocusState private var coronaActiva: Bool

Text("\(minutos) min")
    .font(.system(size: 44, weight: .semibold, design: .rounded))
    .focusable()
    .focused($coronaActiva)
    .digitalCrownRotation($minutos.doubleValor, from: 1, through: 60, by: 1)
