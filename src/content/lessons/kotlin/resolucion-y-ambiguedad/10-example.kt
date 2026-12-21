context(log: Logger)
fun Logger.duplicado(): Unit {
    // aqui hay dos valores de tipo Logger a la vez: this y log
    info("via receptor")          // resuelve por receptor de extension
    log.info("via contexto")      // resuelve por nombre
    // una llamada que exija un contexto Logger sera ambigua
}
