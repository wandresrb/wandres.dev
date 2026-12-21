import androidx.tracing.Trace

// Trabajo que cruza hilos: emparejamiento por testigo, no por pila.
fun iniciarDescarga(tarea: Tarea) {
    Trace.beginAsyncSection("descarga", tarea.id)
    cola.enviar(tarea) { Trace.endAsyncSection("descarga", tarea.id) }
    Trace.setCounter("descargas:en-vuelo", cola.tamano.toLong())
}
