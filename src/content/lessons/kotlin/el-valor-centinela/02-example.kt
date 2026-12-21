// En la libreria estandar, dentro de kotlin.coroutines.intrinsics
val COROUTINE_SUSPENDED: Any

// El codigo generado lo compara siempre por identidad
val r = cargarUsuario(id, estado)
if (r === COROUTINE_SUSPENDED) return COROUTINE_SUSPENDED
