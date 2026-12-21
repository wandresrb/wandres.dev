class Descriptor(private val k: KClass<*>) {
    // No se decodifica nada hasta la primera lectura real
    val campos: List<KProperty1<Any, *>> by lazy {
        @Suppress("UNCHECKED_CAST")
        k.memberProperties.toList() as List<KProperty1<Any, *>>
    }
}

private val cache = ConcurrentHashMap<KClass<*>, Descriptor>()
fun descriptorDe(k: KClass<*>): Descriptor = cache.getOrPut(k) { Descriptor(k) }
