struct Ajustes {
    private var volumenGuardado: Int = 5
    var volumen: Int {
        get { volumenGuardado }
        set { volumenGuardado = min(max(newValue, 0), 10) }
    }
}
