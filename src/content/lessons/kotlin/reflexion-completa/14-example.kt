fun <T : Any> construir(k: KClass<T>, datos: Map<String, Any?>): T {
    val ctor = k.primaryConstructor ?: error("sin constructor primario")
    val args = ctor.parameters
        .filter { it.name in datos || !it.isOptional }
        .associateWith { datos[it.name] }
    return ctor.callBy(args)
}
