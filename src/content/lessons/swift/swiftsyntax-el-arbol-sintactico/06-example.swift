let nombre = "volumen"

// raw inserta codigo: el identificador aparece desnudo
let a: DeclSyntax = "var \(raw: nombre)Doble: Int { \(raw: nombre) * 2 }"

// literal inserta un dato ya escapado, con sus comillas
let b: DeclSyntax = "let etiqueta = \(literal: nombre)"
