class Sesion(var token: String)

@JsExport
fun abrirSesion(token: String): JsReference<Sesion> = Sesion(token).toJsReference()

@JsExport
fun renovar(sesion: JsReference<Sesion>, token: String) {
    sesion.get().token = token
}
