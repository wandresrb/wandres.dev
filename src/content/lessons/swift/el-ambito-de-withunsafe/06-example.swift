let nombres = ["ada", "grace"]

nombres.withUnsafeBufferPointer { b in
    print(b.count)                       // presta el almacenamiento real
}

var texto = "hola"
texto.withUTF8 { bytes in
    print(bytes.count)                   // 4, sin terminador
}
texto.withCString { c in
    print(strlen(c))                     // 4, con terminador cero anadido
}
