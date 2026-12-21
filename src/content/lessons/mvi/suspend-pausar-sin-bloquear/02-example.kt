// Bloqueante: el hilo que ejecuta esto queda inmovilizado dos segundos
fun cargarBloqueando(id: String): Perfil {
    Thread.sleep(2000)          // el hilo no puede hacer nada mas
    return api.perfilSincrono(id)
}

// Suspendible: en el punto de suspension el hilo se va y vuelve luego
suspend fun cargar(id: String): Perfil {
    delay(2000)                 // suspende: el hilo queda libre
    return api.perfil(id)       // otra funcion suspend
}
