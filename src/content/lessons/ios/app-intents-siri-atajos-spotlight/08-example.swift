enum ErrorNotas: Error, CustomLocalizedStringResourceConvertible {
    case sinSesion
    var localizedStringResource: LocalizedStringResource {
        "Inicia sesion en la app para archivar notas"
    }
}
