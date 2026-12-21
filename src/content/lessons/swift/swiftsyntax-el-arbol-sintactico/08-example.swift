@attached(member, names: arbitrary)
public macro DeteccionDeCasos() =
    #externalMacro(module: "MisMacrosMacros", type: "DeteccionDeCasosMacro")
