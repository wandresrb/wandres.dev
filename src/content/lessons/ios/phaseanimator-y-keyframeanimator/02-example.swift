enum Sacudida: CaseIterable {
    case centro, izquierda, derecha, reposo

    var desplazamiento: CGFloat {
        switch self {
        case .centro, .reposo: 0
        case .izquierda: -14
        case .derecha: 14
        }
    }
}

SecureField("Contraseña", text: $clave)
    .phaseAnimator(Sacudida.allCases, trigger: intentosFallidos) { vista, fase in
        vista.offset(x: fase.desplazamiento)
    } animation: { fase in
        .spring(duration: 0.10, bounce: 0.5)
    }
