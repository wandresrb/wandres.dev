// Rompe la cache de configuracion: lee el entorno directamente y captura project
tasks.register("informe") {
    doLast {
        val rama = System.getenv("GIT_BRANCH")
        println("$rama en ${project.name}")
    }
}

// Compatible: los valores se declaran fuera y viajan como Provider
val rama = providers.environmentVariable("GIT_BRANCH").orElse("desconocida")
val nombre = project.name
tasks.register("informe") {
    val ramaCapturada = rama
    doLast { println("${ramaCapturada.get()} en $nombre") }
}
