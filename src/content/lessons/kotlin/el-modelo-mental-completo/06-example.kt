// Lo que escribes.
class Vista {
    val items: Flow<Item>
        field = MutableSharedFlow()
}

// Lo que significa: un campo mutable privado y una vista publica de solo lectura,
// generados por el compilador en lugar de duplicados a mano.
