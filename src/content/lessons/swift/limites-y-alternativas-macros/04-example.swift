// Lo que te gustaria escribir y no puedes
@propertyWrapper
struct Validado<Valor> {
    var wrappedValue: Valor {
        get throws { ... }        // no encaja con el patron de wrapper
    }
}
