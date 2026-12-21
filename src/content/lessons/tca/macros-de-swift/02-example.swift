// Declaración de una macro: la firma vive en tu módulo,
// la implementación vive en un plugin del compilador.
@attached(member, names: named(State), named(Action))
@attached(extension, conformances: Reducer)
public macro Reducer() = #externalMacro(
  module: "ComposableArchitectureMacros",
  type: "ReducerMacro"
)
