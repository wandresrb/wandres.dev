// Mundo imperativo: alguien debe empujar cada cambio hacia la pantalla
final class PerfilViewModel {
    var nombreFormateado: String = "" { didSet { onChange?() } }
    var onChange: (() -> Void)?
}

final class PerfilViewController: UIViewController {
    let vm = PerfilViewModel()
    override func viewDidLoad() {
        super.viewDidLoad()
        vm.onChange = { [weak self] in self?.render() }   // el puente manual
    }
}
