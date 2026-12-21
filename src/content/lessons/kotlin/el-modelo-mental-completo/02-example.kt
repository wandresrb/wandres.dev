// El tipo cambia dentro de la rama porque el compilador lo demuestra,
// no porque el editor lo adivine.
fun longitud(s: String?): Int {
    if (s == null) return 0
    return s.length          // aqui s es String, no String?
}

// Los platform types son el agujero deliberado: Java no aporta la premisa.
val nombre = objetoJava.getNombre()   // tipo String!, ni una cosa ni la otra
