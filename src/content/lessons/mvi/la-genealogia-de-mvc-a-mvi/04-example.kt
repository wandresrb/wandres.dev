interface PerfilView {
    fun mostrarCargando()
    fun mostrarNombre(nombre: String)
    fun mostrarError(mensaje: String)
}

class PerfilPresenter(private val view: PerfilView, private val repo: Repo) {
    fun cargar() {
        view.mostrarCargando()
        repo.pedirPerfil { resultado ->
            if (resultado.ok) view.mostrarNombre(resultado.nombre)
            else view.mostrarError(resultado.mensaje)
        }
    }
}
