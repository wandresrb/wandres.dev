final class ContadorViewController: UIViewController {
  private let store: StoreOf<Contador>
  private let etiqueta = UILabel()
  private let indicador = UIActivityIndicatorView()

  init(store: StoreOf<Contador>) {
    self.store = store
    super.init(nibName: nil, bundle: nil)
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    observe { [weak self] in
      guard let self else { return }
      etiqueta.text = "\(store.cuenta)"
      indicador.isHidden = !store.cargando
    }
  }
}
