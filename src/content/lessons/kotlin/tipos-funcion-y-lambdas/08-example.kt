nombres.map { it.length }              // hay it: el tipo viene de map
val f: (String) -> Int = { it.length } // hay it: el tipo viene de la izquierda
// val g = { it.length }               // no hay it: nada aporta el tipo

nombres.map { nombre -> nombre.length } // no hay it: se declaro un nombre
nombres.zip(edades) { n, e -> n to e }  // no hay it: la aridad es dos
