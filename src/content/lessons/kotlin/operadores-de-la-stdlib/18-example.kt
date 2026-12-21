val etiquetadas = nombres.zip(valores)                       // List de Pair
val formateadas = nombres.zip(valores) { n, v -> "$n=$v" }   // sin Pair intermedio
val saltos = tiempos.zipWithNext { a, b -> b - a }
