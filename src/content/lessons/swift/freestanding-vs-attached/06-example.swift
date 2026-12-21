@freestanding(declaration, names: arbitrary)
public macro definirUnidades(_ nombres: String...) =
    #externalMacro(module: "MisMacrosMacros", type: "UnidadesMacro")

definirUnidades("Metro", "Segundo", "Kilogramo")
// genera tres struct con la misma forma
