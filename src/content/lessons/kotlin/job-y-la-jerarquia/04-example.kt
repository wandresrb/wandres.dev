val padre = Job()
val hija = CoroutineScope(padre).launch {
    delay(1_000)
}

println(padre.isActive)     // true
println(padre.children.count())   // 1
hija.join()                 // suspende hasta que la hija termina
