@Test(.disabled("El servidor de pruebas no soporta HTTP/3 todavía"))
func negociaHTTP3() { /* … */ }

@Test(.enabled(if: ProcessInfo.processInfo.environment["CI"] == nil))
func requiereLlaveroLocal() { /* … */ }
