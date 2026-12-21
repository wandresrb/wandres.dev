// Estilo directo: el resultado sale por retorno
fun sumar(a: Int, b: Int): Int = a + b

// Estilo de paso de continuaciones: el resultado sale por parametro
fun sumarCps(a: Int, b: Int, k: (Int) -> Unit): Unit = k(a + b)
