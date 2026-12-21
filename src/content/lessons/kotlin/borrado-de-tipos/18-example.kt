inline fun <reified T> firma(): String = "${T::class.simpleName} vs ${typeOf<T>()}"

firma<List<String>>()   // List vs kotlin.collections.List<kotlin.String>
firma<String?>()        // String vs kotlin.String?
