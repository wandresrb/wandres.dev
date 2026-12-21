// Lo que escribes
@Composable
fun Saludo(nombre: String) {
    Text(text = "Hola $nombre")
}

// Lo que genera el plugin, drasticamente simplificado
fun Saludo(nombre: String, composer: Composer, changed: Int) {
    composer.startRestartGroup(0x7f3a91c2)   // clave derivada del sitio de llamada
    // si el parametro no cambio, se salta el cuerpo entero
    Text(text = "Hola $nombre", composer, 0)
    composer.endRestartGroup()?.updateScope { c, _ ->
        Saludo(nombre, c, changed or 1)      // como reejecutarse mas tarde
    }
}
