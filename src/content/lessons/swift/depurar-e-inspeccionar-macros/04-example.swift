import SwiftSyntaxMacrosTestSupport
import XCTest
@testable import MisMacrosMacros

final class DeteccionDeCasosTests: XCTestCase {
    let macros: [String: any Macro.Type] = ["DeteccionDeCasos": DeteccionDeCasosMacro.self]

    func testGeneraUnaPropiedadPorCaso() {
        assertMacroExpansion(
            """
            @DeteccionDeCasos
            enum Estado {
                case cargando
            }
            """,
            expandedSource: """
            enum Estado {
                case cargando

                var esCargando: Bool {
                    if case .cargando = self { return true }
                    return false
                }
            }
            """,
            macros: macros
        )
    }
}
