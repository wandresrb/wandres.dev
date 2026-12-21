private fun generarPara(clase: KSClassDeclaration) {
    val fuente = clase.containingFile ?: return
    val paquete = clase.packageName.asString()
    val nombre = clase.simpleName.asString()
    val props = clase.getAllProperties()
        .filter { it.hasBackingField }
        .map { it.simpleName.asString() }
        .toList()

    codeGenerator.createNewFile(
        dependencies = Dependencies(aggregating = false, fuente),
        packageName = paquete,
        fileName = nombre + "AMapa",
    ).bufferedWriter().use { out ->
        out.appendLine("package " + paquete)
        out.appendLine()
        out.appendLine("fun " + nombre + ".aMapa(): Map<String, Any?> = mapOf(")
        props.forEach { p -> out.appendLine("    \"" + p + "\" to " + p + ",") }
        out.appendLine(")")
    }
}
