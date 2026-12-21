// MVVM clasico: varios observables mutables, la vista los combina.
class PerfilViewModel : ViewModel() {
    val nombre = MutableStateFlow("")
    val cargando = MutableStateFlow(false)
    val error = MutableStateFlow<String?>(null)

    fun onNombreCambiado(n: String) { nombre.value = n }
    fun onGuardar() {
        cargando.value = true
        // ...mas tarde, en otra corrutina, se tocan cargando y error por separado
    }
}
