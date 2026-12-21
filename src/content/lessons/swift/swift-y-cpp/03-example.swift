import Geometria
import CxxStdlib

let puntos = muestrear(1000)          // std::vector importado como secuencia
for p in puntos where p.norma() > 1 { procesar(p) }

let suma = puntos.map(\.x).reduce(0, +)
