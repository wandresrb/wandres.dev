// Concatenar fuentes: el prefijo garantiza unicidad global.
LazyColumn {
    items(fijados, key = { "fijado-${it.id}" }) { m -> FilaMensaje(m) }
    items(recientes, key = { "reciente-${it.id}" }) { m -> FilaMensaje(m) }
}
