inline fun enHilo(crossinline bloque: () -> Unit) {
    Thread { bloque() }.start()
}

fun lanzar() {
    enHilo {
        // return aqui no compila: lanzar podria haber terminado ya
        println("trabajo")
    }
}
