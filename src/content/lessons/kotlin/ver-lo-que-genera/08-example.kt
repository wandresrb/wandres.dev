@JvmInline
value class Id(val v: Long)

fun directo(id: Id): Long = id.v          // parametro: se desempaqueta
fun nulable(id: Id?): Long? = id?.v       // nulable: reaparece el boxing
fun enLista(ids: List<Id>): Int = ids.size // generico: tambien boxea
