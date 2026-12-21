// Demos/PerfilDemo/PerfilDemoApp.swift
import SwiftUI
import FeaturePerfil
import DominioFalso

@main
struct PerfilDemoApp: App {
    var body: some Scene {
        WindowGroup {
            NavigationStack {
                PerfilView(
                    cliente: ClienteAPIFalso.conDatos,
                    usuario: .ejemplo
                )
            }
        }
    }
}
