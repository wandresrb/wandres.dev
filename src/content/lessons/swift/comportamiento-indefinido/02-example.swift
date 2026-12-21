func leer(_ p: UnsafePointer<Int>?) -> Int {
    let v = p!.pointee          // aqui el compilador aprende: p no es nil
    if p == nil { return 0 }    // ...y por tanto puede borrar esta rama entera
    return v
}
