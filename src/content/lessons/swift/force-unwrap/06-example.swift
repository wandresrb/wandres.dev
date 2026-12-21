func require<T>(
    _ valor: T?,
    _ invariante: @autoclosure () -> String,
    file: StaticString = #fileID,
    line: UInt = #line
) -> T {
    guard let valor else {
        fatalError("Invariante rota: \(invariante())", file: file, line: line)
    }
    return valor
}

let base = require(
    URL(string: "https://api.ejemplo.com/v1"),
    "la URL base es un literal validado en la revisión de código"
)
