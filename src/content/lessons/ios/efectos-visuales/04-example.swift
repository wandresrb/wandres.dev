LinearGradient(stops: [
    .init(color: .indigo, location: 0.0),
    .init(color: .purple, location: 0.55),
    .init(color: .pink,   location: 1.0),
], startPoint: .topLeading, endPoint: .bottomTrailing)

AngularGradient(colors: [.red, .yellow, .green, .red], center: .center)

MeshGradient(width: 3, height: 3,
             points: rejilla,          // nueve vertices en espacio unitario
             colors: paleta)           // un color por vertice
