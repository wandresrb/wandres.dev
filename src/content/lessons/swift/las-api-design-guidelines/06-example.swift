// La palabra sobra: el tipo ya lo dice
func eliminarElemento(_ elemento: Elemento)
lista.eliminarElemento(x)

// La palabra falta: sin ella la llamada es ambigua
func eliminar(_ elemento: Elemento)
lista.eliminar(x)                 // correcto
func eliminar(en posicion: Indice)  // hace falta la etiqueta
