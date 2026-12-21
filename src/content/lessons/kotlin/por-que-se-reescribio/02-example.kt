interface Nodo
class Hoja(val valor: Int) : Nodo

fun leer(n: Nodo?): Int {
    if (n !is Hoja) return 0
    // K1 perdia el hecho al cruzar el retorno temprano en algunos casos;
    // K2 lo conserva porque el grafo de flujo es parte de la resolucion.
    return n.valor
}
