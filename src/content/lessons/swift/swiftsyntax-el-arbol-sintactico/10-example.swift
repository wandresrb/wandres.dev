import SwiftSyntax
import SwiftSyntaxMacros
import SwiftDiagnostics

public struct DeteccionDeCasosMacro: MemberMacro {
    public static func expansion(
        of node: AttributeSyntax,
        providingMembersOf declaration: some DeclGroupSyntax,
        in context: some MacroExpansionContext
    ) throws -> [DeclSyntax] {

        guard let enumDecl = declaration.as(EnumDeclSyntax.self) else {
            context.diagnose(Diagnostic(node: node, message: MensajeMacro.soloEnums))
            return []
        }

        let elementos = enumDecl.memberBlock.members
            .compactMap { $0.decl.as(EnumCaseDeclSyntax.self) }
            .flatMap { $0.elements }

        return elementos.map { elemento in
            let caso = elemento.name.text
            let capitalizado = caso.prefix(1).uppercased() + caso.dropFirst()
            return """
                var es\(raw: capitalizado): Bool {
                    if case .\(raw: caso) = self { return true }
                    return false
                }
                """
        }
    }
}
