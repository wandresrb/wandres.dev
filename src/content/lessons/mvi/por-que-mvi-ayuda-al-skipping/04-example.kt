fun marcarLeido(id: Long) = intent {
    reduce {
        state.copy(
            mensajes = state.mensajes.mutate { l ->
                val i = l.indexOfFirst { it.id == id }
                if (i >= 0) l[i] = l[i].copy(leido = true)
            }.toImmutableList(),
        )
    }
}
