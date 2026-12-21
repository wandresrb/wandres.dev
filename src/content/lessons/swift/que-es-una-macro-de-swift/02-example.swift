// Declaracion: lo que ve quien la usa
@freestanding(expression)
public macro stringify<T>(_ valor: T) -> (T, String) =
    #externalMacro(module: "MisMacrosMacros", type: "StringifyMacro")

// Uso
let par = #stringify(2 + 3)   // par == (5, "2 + 3")
