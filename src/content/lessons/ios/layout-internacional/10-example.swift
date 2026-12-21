#Preview("Árabe, texto grande") {
    FilaTarea(tarea: .ejemplo)
        .environment(\.locale, Locale(identifier: "ar"))
        .environment(\.layoutDirection, .rightToLeft)
        .environment(\.dynamicTypeSize, .accessibility3)
}
