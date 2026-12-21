val solo: List<Int> = listOf(1, 2, 3)
val mut: MutableList<Int> = mutableListOf(1, 2, 3)

mut.add(4)        // compila: el metodo existe en MutableList
// solo.add(4)    // no compila: el metodo no existe en List
