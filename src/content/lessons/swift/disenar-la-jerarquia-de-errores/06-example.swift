extension ErrorDeCatalogo {
    var esTransitorio: Bool {
        if case .fallaTecnica(let causa) = self { return causa is ErrorDeTransporte }
        return false
    }
}
