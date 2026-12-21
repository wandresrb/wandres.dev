import AppTrackingTransparency
import SwiftUI

struct RaizApp: View {
    @Environment(\.scenePhase) private var fase
    var body: some View {
        Contenido()
            .task(id: fase) {
                guard fase == .active else { return }
                // pequena espera: la escena activa no garantiza ventana presentable
                try? await Task.sleep(for: .milliseconds(500))
                _ = await ATTrackingManager.requestTrackingAuthorization()
            }
    }
}
