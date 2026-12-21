LazyColumn {
    items(
        items = entradas,
        key = { entrada -> entrada.id },
        contentType = { entrada ->
            when (entrada) {
                is Entrada.Cabecera -> "cabecera"
                is Entrada.Foto -> "foto"
                is Entrada.Texto -> "texto"
            }
        },
    ) { entrada -> FilaEntrada(entrada) }
}
