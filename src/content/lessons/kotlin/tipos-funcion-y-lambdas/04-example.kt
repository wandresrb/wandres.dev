val a: (Int) -> Int = { n -> n + 1 }   // el tipo viene de la izquierda
val b = { n: Int -> n + 1 }            // el tipo se deduce del literal
// val c = { n -> n + 1 }              // error: no hay informacion suficiente
