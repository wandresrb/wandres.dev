var contador = 0
withUnsafeMutablePointer(to: &contador) { p in
    p.pointee += 1
    // contador += 1     // acceso solapado: exclusividad violada
}
