val extras = arrayOf("b", "c")

unir("-", *extras)              // a nivel logico: unir("-", "b", "c")
unir("-", "a", *extras, "d")    // se puede mezclar en cualquier posicion
