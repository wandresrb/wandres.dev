fun describir(lista: MutableList<*>) {
    println("tamano: ${lista.size}")
    val primero: Any? = lista.firstOrNull()   // leer devuelve el limite superior
    // lista.add("x")                         // imposible: el parametro es Nothing
    // lista.add(null)                        // tambien imposible, por lo mismo
    lista.clear()                             // valido: no menciona el parametro
}
