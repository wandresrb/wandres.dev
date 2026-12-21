do throws(ErrorDeAnalisis) {
    try analizar(fuente)
} catch {
    // aquí `error` es de tipo ErrorDeAnalisis, no un existencial
    señalarEnEditor(error)
}
