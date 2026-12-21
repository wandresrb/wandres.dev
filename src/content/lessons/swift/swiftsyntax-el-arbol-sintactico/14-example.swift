enum MensajeMacro: String, DiagnosticMessage {
    case soloEnums
    var message: String { "DeteccionDeCasos solo puede aplicarse a un enum" }
    var severity: DiagnosticSeverity { .error }
    var diagnosticID: MessageID { MessageID(domain: "MisMacros", id: rawValue) }
}
