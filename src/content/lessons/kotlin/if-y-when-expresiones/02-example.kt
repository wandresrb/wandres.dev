// El patrón heredado, con estado mutable innecesario
var etiqueta: String
if (n > 0) etiqueta = "positivo" else etiqueta = "no positivo"

// El mismo cálculo como expresión
val etiqueta2 = if (n > 0) "positivo" else "no positivo"
