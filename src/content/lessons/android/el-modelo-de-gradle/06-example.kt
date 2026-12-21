// MAL: el comando se ejecuta en cada configuracion, siempre
val sha = providers.exec {
    commandLine("git", "rev-parse", "--short", "HEAD")
}.standardOutput.asText.get()          // .get() fuerza el valor aqui y ahora

// BIEN: el valor queda envuelto en un Provider y solo se resuelve
// cuando alguna tarea que lo necesita se va a ejecutar de verdad
val shaProvider = providers.exec {
    commandLine("git", "rev-parse", "--short", "HEAD")
}.standardOutput.asText.map { it.trim() }

tasks.register("imprimirSha") {
    val valor = shaProvider              // se captura el Provider, no el String
    doLast { println(valor.get()) }      // doLast corre en la fase de ejecucion
}
