// Una tarea de Gradle que informa cada mes de lo que se esta quedando atras.
// El coste de mirar esto en agosto es cero; el de descubrirlo en diciembre, semanas.
tasks.register("informeDeVersiones") {
    doLast {
        configurations.flatMap { it.dependencies }
            .filterIsInstance<ExternalModuleDependency>()
            .filter { it.version?.contains("alpha") == true }
            .forEach { println("Dependencia en canal inestable: ${it.group}:${it.name}") }
    }
}
