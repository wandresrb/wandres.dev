texto
    .mask(LinearGradient(colors: [.black, .clear],
                         startPoint: .leading, endPoint: .trailing))

ZStack {
    Rectangle().fill(.blue)
    Circle().blendMode(.destinationOut)      // agujero real
}
.compositingGroup()
