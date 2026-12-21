@attached(member, names: named(init), prefixed(_))
@attached(extension, conformances: Equatable, names: named(==))
public macro Modelo() =
    #externalMacro(module: "MisMacrosMacros", type: "ModeloMacro")
