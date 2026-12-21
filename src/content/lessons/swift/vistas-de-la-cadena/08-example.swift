var texto = "cabecera"

texto.withUTF8 { buffer in
  enviarPorLaRed(buffer)        // sin copia, buffer contiguo garantizado
}

// De bytes a cadena, reparando lo invalido con el caracter de reemplazo
let bytes: [UInt8] = [0x68, 0x69, 0xFF]
let reparada = String(decoding: bytes, as: UTF8.self)
print(reparada)                  // hi seguido del rombo de reemplazo

// De bytes a cadena, rechazando lo invalido
if let estricta = String(validating: bytes, as: UTF8.self) {
  print(estricta)
} else {
  print("secuencia invalida")
}
