for escalar in "a1é🚀".unicodeScalars {
  let p = escalar.properties
  print(escalar, escalar.value, p.isAlphabetic, p.generalCategory, p.isEmoji)
}

// Construir un escalar a partir de un valor puede fallar:
// los sustitutos no son escalares validos
let valido = Unicode.Scalar(0x1F680)     // opcional con valor
let invalido = Unicode.Scalar(0xD800)    // nil

// Normalizacion explicita cuando el formato importa
let compuesta = "e\u{0301}".precomposedStringWithCanonicalMapping
print(compuesta.unicodeScalars.count)    // 1
