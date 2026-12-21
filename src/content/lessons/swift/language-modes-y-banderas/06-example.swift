// Politica por defecto en lugar de anotacion repetida
.target(
    name: "Interfaz",
    swiftSettings: [
        .swiftLanguageMode(.v6),
        .defaultIsolation(MainActor.self)
    ]
)
// Con esto el modulo entero vive en el actor principal salvo
// lo que marques explicitamente como no aislado, que es justo
// el reparto que quiere una capa de presentacion.
