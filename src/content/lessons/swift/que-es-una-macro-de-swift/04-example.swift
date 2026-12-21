// Implementacion, en el objetivo de macro
public struct StringifyMacro: ExpressionMacro {
    public static func expansion(
        of node: some FreestandingMacroExpansionSyntax,
        in context: some MacroExpansionContext
    ) throws -> ExprSyntax {
        guard let arg = node.arguments.first?.expression else {
            throw MacroError.faltaArgumento
        }
        return "(\(arg), \(literal: arg.description))"
    }
}
