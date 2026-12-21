var cfg = Config()                       // inicializador de ceros sintetizado
let nombre = withUnsafeBytes(of: &cfg.nombre) { crudo in
    String(cString: crudo.bindMemory(to: CChar.self).baseAddress!)
}
