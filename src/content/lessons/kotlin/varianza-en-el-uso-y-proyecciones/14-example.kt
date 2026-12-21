fun claves(mapa: Map<*, String>): Set<Any?> = mapa.keys       // solo se ignora la clave
fun cualquierMapa(mapa: Map<*, *>): Int = mapa.size           // se ignoran ambos
fun aplicar(f: (Nothing) -> String): String = "no invocable"  // el limite in llevado al extremo
