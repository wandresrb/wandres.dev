// Perfil embebido: mismo lenguaje, mismas garantias, sin metadatos dinamicos
enum Registro: UInt32 { case control = 0x40021000, estado = 0x40021004 }

func escribir(_ r: Registro, _ v: UInt32) {
    UnsafeMutablePointer<UInt32>(bitPattern: UInt(r.rawValue))!.pointee = v
}

// Lo que NO compila aqui, y por que:
//   let x: Any = 42        -> requiere metadatos de tipo en runtime
//   if let s = x as? P     -> requiere casting dinamico
//   String(describing: x)  -> requiere reflexion
