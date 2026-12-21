for (x in coleccion) usar(x)

// se traduce, conceptualmente, a esto:
val it = coleccion.iterator()
while (it.hasNext()) {
    val x = it.next()
    usar(x)
}
