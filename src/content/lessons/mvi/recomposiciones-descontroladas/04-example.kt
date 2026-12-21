// Cada hijo recibe lo suyo, y el valor de altisima frecuencia se difiere
@Composable
fun PerfilPantalla(vm: PerfilViewModel) {
    val estado by vm.container.stateFlow.collectAsStateWithLifecycle()
    val listo = estado as? PerfilState.Listo ?: return
    Cabecera(listo.cabecera)
    Muro(listo.muro, desplazamiento = { scroll.value })
}
