ViewThatFits(in: .horizontal) {
    HStack { Text(titulo); Spacer(); Text(valor) }
    VStack(alignment: .leading) { Text(titulo); Text(valor) }
}
