@propertyWrapper
struct Preferencia<Valor> {
    let clave: String
    let porDefecto: Valor
    let almacen: UserDefaults

    init(wrappedValue: Valor, _ clave: String, almacen: UserDefaults = .standard) {
        self.porDefecto = wrappedValue
        self.clave = clave
        self.almacen = almacen
    }

    var wrappedValue: Valor {
        get { almacen.object(forKey: clave) as? Valor ?? porDefecto }
        nonmutating set { almacen.set(newValue, forKey: clave) }
    }
}

struct Configuracion {
    @Preferencia("modoOscuro") var modoOscuro = false
    @Preferencia("nombreUsuario") var nombreUsuario = "invitado"
}
