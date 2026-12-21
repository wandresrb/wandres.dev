var x = 42
let doble = withUnsafePointer(to: &x) { p -> Int in
    p.pointee * 2          // p vive exactamente hasta el cierre de esta llave
}
print(doble)               // 84
