object ClavesResultado {
    const val FILTRO = "resultado_filtro"
}

// En el destino que responde
@Composable
fun SelectorRuta(nav: NavHostController) {
    SelectorPantalla(
        alElegir = { filtro ->
            nav.previousBackStackEntry
                ?.savedStateHandle
                ?.set(ClavesResultado.FILTRO, filtro.name)
            nav.popBackStack()
        },
    )
}
