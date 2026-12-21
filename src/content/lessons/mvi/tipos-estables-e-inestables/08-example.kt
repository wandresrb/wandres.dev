// Conversion en el borde: el dominio habla su idioma, la pantalla el suyo.
fun List<MensajeDominio>.aEstado(): ImmutableList<Mensaje> =
    map { Mensaje(id = it.id, texto = it.cuerpo, leido = it.visto) }
        .toImmutableList()
