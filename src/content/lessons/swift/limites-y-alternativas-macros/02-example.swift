@propertyWrapper struct Recortado { /* envuelve String */ }
@propertyWrapper struct Registrado<Valor> { /* envuelve cualquier cosa */ }

struct Perfil {
    // El tipo real del almacenamiento es Registrado de Recortado,
    // no dos comportamientos sumados sobre un String
    @Registrado @Recortado var apodo = ""
}
