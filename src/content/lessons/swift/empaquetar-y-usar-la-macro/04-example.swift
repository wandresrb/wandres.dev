import SwiftCompilerPlugin
import SwiftSyntaxMacros

@main
struct MisMacrosPlugin: CompilerPlugin {
    let providingMacros: [any Macro.Type] = [
        DeteccionDeCasosMacro.self,
        StringifyMacro.self
    ]
}
