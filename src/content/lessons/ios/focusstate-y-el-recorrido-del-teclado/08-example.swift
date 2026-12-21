.sheet(isPresented: $mostrandoHoja) {
    HojaDeCodigo()
}
.onChange(of: mostrandoHoja) { _, presentada in
    if !presentada { campoActivo = .correo }
}
