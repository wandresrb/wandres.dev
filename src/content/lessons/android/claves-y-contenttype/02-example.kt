// Identidad posicional: el estado se queda pegado al indice, no al dato.
LazyColumn {
    items(mensajes) { mensaje -> FilaMensaje(mensaje) }
}

// Identidad declarada: el estado viaja con el dato aunque cambie de sitio.
LazyColumn {
    items(mensajes, key = { mensaje -> mensaje.id }) { mensaje ->
        FilaMensaje(mensaje)
    }
}
