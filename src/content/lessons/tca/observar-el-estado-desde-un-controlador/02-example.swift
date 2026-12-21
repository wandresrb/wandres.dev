final class PerfilViewController: UIViewController {
  private let store: StoreOf<Perfil>
  private let nombre = UILabel()
  private let insignia = UILabel()
  private let guardar = UIButton(type: .system)

  override func viewDidLoad() {
    super.viewDidLoad()
    configurarJerarquia()

    observe { [weak self] in
      guard let self else { return }
      nombre.text = store.nombre
      insignia.isHidden = !store.esVerificado
      guardar.isEnabled = store.puedeGuardar
      title = store.titulo
    }
  }
}
