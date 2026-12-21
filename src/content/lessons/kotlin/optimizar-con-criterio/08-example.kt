// Tres etapas, dos listas intermedias
val a = xs.map { it * 2 }.filter { it % 3 == 0 }.map { it.toString() }

// Una etapa, una lista, sin secuencias ni bucles manuales
val b = xs.mapNotNull { v -> (v * 2).takeIf { it % 3 == 0 }?.toString() }
