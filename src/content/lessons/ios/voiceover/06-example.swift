VStack(alignment: .leading) {
    Text(persona.nombre).font(.headline)
    Text(persona.cargo).font(.subheadline)
    Text(persona.hora).font(.caption)
    Image(systemName: "checkmark.seal.fill")
}
.accessibilityElement(children: .combine)
.accessibilityLabel("\(persona.nombre), \(persona.cargo), verificado")
.accessibilityValue("Ultima conexion \(persona.hora)")
