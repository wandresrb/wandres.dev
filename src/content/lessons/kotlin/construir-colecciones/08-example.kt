var fugado: MutableList<Int>? = null

val resultado = buildList {
    add(1)
    fugado = this          // la referencia sale del ambito
}

fugado?.add(2)             // falla: la coleccion ya esta sellada
