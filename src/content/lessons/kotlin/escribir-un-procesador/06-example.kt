override fun process(resolver: Resolver): List<KSAnnotated> {
    val simbolos = resolver.getSymbolsWithAnnotation("com.ejemplo.AMapa")
    val (validos, aplazados) = simbolos.partition { it.validate() }

    validos.filterIsInstance<KSClassDeclaration>()
        .filter { comprobarForma(it) }
        .forEach { generarPara(it) }

    validos.filterNot { it is KSClassDeclaration }
        .forEach { logger.error("AMapa solo se aplica a clases", it) }

    return aplazados
}

private fun comprobarForma(clase: KSClassDeclaration): Boolean = when {
    Modifier.DATA !in clase.modifiers -> {
        logger.error("AMapa exige una clase de datos", clase); false
    }
    clase.typeParameters.isNotEmpty() -> {
        logger.error("AMapa no admite clases genericas", clase); false
    }
    else -> true
}
