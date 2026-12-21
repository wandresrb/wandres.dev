final class PanelViewController: UIViewController {
    private lazy var anfitrion = UIHostingController(rootView: ResumenView(modelo: modelo))

    override func viewDidLoad() {
        super.viewDidLoad()
        addChild(anfitrion)
        anfitrion.view.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(anfitrion.view)
        NSLayoutConstraint.activate([
            anfitrion.view.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            anfitrion.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            anfitrion.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            anfitrion.view.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        anfitrion.didMove(toParent: self)
    }
}
