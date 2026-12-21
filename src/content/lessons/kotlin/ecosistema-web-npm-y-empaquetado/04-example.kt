@JsModule("date-fns")
external object DateFns {
    fun formatDistance(fecha: Date, base: Date): String
}

// Una funcion exportada por defecto, en su propio fichero
@file:JsModule("is-sorted")

external fun <T> sorted(a: Array<T>): Boolean
