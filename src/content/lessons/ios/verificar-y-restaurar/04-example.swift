// Derechos heredados: quien instalo antes de la version de pago conserva el acceso
func compraroriginalEsAnteriorA(_ version: Int) async -> Bool {
    guard let resultado = try? await AppTransaction.shared,
          case .verified(let appTransaccion) = resultado,
          let original = Int(appTransaccion.originalAppVersion) else { return false }
    return original < version
}
