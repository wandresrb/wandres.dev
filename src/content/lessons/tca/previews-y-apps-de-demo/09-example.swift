import ComposableArchitecture
import PerfilFeature
import SwiftUI

@main
struct PerfilDemoApp: App {
  static let store = Store(initialState: Perfil.State()) {
    Perfil()
  } withDependencies: {
    $0.apiClient = .previewValue
    $0.continuousClock = ImmediateClock()
    $0.uuid = .incrementing
  }
  var body: some Scene {
    WindowGroup { NavigationStack { PerfilView(store: Self.store) } }
  }
}
