let placa = RoundedRectangle(cornerRadius: 24)
    .subtracting(Circle().size(width: 40, height: 40).offset(x: 12, y: 12))

let progreso = Circle()
    .trim(from: 0, to: 0.72)
    .stroke(style: StrokeStyle(lineWidth: 8, lineCap: .round))

let borde = Capsule()
    .strokeBorder(.tint, lineWidth: 6)   // exige InsettableShape
