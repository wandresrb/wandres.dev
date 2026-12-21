// Estilo previo, con ViewStore y suscripciones explicitas
private var cancellables: Set<AnyCancellable> = []

override func viewDidLoad() {
  super.viewDidLoad()
  let viewStore = ViewStore(store, observe: { $0 })

  viewStore.publisher.nombre
    .sink { [weak self] valor in self?.nombre.text = valor }
    .store(in: &cancellables)

  viewStore.publisher.puedeGuardar
    .sink { [weak self] valor in self?.guardar.isEnabled = valor }
    .store(in: &cancellables)
}
