struct Caja {
    private var interno = 0
    var valor: Int {
        get { print("get"); return interno }
        set { print("set"); interno = newValue }
    }
}

var c = Caja()
tresPasos(&c.valor)
// get          ← copy in
// set          ← copy out, una sola vez al retornar
