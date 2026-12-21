sealed interface PantallaIntent {
    sealed interface Formulario : PantallaIntent {
        data class CampoEditado(val campo: Campo, val valor: String) : Formulario
        data object EnvioPulsado : Formulario
    }
    sealed interface Lista : PantallaIntent {
        data class FilaTocada(val id: String) : Lista
        data object FinalAlcanzado : Lista
    }
}
