@freestanding(expression)
public macro URL(_ cadena: String) -> URL =
    #externalMacro(module: "MisMacrosMacros", type: "URLMacro")

// Si la cadena no es una URL valida, el error sale al compilar
let api = #URL("https://ejemplo.dev/v1")
