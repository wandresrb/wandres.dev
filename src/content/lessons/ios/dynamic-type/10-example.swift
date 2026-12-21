#Preview("AX5") {
    FichaPersona(persona: .ejemplo)
        .dynamicTypeSize(.accessibility5)
}

#Preview("Rango completo") {
    ForEach(DynamicTypeSize.allCases, id: \.self) { t in
        FichaPersona(persona: .ejemplo).dynamicTypeSize(t)
    }
}
