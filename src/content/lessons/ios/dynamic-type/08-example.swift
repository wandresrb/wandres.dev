let disposicion = tamano.isAccessibilitySize
    ? AnyLayout(VStackLayout(alignment: .leading))
    : AnyLayout(HStackLayout(alignment: .firstTextBaseline))

disposicion {
    Text(titulo).fixedSize(horizontal: false, vertical: true)
    Spacer(minLength: 0)
    Text(valor)
}
