@UIBindable var store: StoreOf<Formulario>

override func viewDidLoad() {
  super.viewDidLoad()
  campo.bind(text: $store.texto)
  interruptor.bind(isOn: $store.notificaciones)
}
