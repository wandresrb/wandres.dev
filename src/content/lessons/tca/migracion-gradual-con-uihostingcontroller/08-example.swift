final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  let store = Store(initialState: App.State()) { App() }
  var window: UIWindow?

  func scene(_ escena: UIScene, willConnectTo _: UISceneSession, options _: UIScene.ConnectionOptions) {
    guard let escena = escena as? UIWindowScene else { return }
    let raiz = BandejaViewController(store: store.scope(state: \.bandeja, action: \.bandeja))
    window = UIWindow(windowScene: escena)
    window?.rootViewController = UINavigationController(rootViewController: raiz)
    window?.makeKeyAndVisible()
  }
}
