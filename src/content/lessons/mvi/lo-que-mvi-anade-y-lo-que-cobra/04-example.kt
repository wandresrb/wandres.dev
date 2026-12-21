// Un solo cambio, atomico: o se ve el estado viejo entero, o el nuevo entero.
_state.update { actual ->
    actual.copy(contenido = if (items.isEmpty()) Contenido.Vacio else Contenido.Exito(items))
}
