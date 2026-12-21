enum Prioridad { case none, alta }

let ambiguo: Prioridad? = .none          // el compilador asume Optional.none y avisa
let interior: Prioridad? = .some(.none)  // presente, y dentro la prioridad none
let vacio: Prioridad? = nil              // sin ambigüedad posible
