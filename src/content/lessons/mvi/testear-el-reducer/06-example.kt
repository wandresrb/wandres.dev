// Antipatron: el test repite la formula y por tanto no la comprueba
assertEquals(inicial.lineas.sumOf { it.precio * it.unidades }, siguiente.total)

// Correcto: el valor esperado es un literal escrito por una persona
assertEquals(30, siguiente.total)
