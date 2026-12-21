struct BotonCompartir: UIViewControllerRepresentable {
    let comparticion: CKShare
    let contenedor: CKContainer

    func makeUIViewController(context: Context) -> UICloudSharingController {
        let vc = UICloudSharingController(share: comparticion, container: contenedor)
        vc.availablePermissions = [.allowPrivate, .allowReadWrite]
        vc.delegate = context.coordinator
        return vc
    }

    func updateUIViewController(_ vc: UICloudSharingController, context: Context) {}
    func makeCoordinator() -> Coordinador { Coordinador() }
}
