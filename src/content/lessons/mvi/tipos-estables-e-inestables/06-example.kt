// build.gradle.kts
// implementation("org.jetbrains.kotlinx:kotlinx-collections-immutable:0.3.8")

data class BandejaState(
    val mensajes: ImmutableList<Mensaje> = persistentListOf(),
    val filtro: String = "",
)

// Producir un estado nuevo sin copiar toda la estructura.
fun marcarLeido(state: BandejaState, id: Long) = state.copy(
    mensajes = state.mensajes.mutate { lista ->
        val i = lista.indexOfFirst { it.id == id }
        if (i >= 0) lista[i] = lista[i].copy(leido = true)
    }.toImmutableList(),
)
