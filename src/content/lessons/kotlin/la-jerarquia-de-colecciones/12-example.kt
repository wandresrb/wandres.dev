fun sabotear(lista: List<String>) {
    (lista as? MutableList<String>)?.add("intruso")   // funciona si por debajo es mutable
}
