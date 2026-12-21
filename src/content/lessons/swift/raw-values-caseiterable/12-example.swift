for caso in Categoria.allCases {
    assert(Categoria(rawValue: caso.rawValue) == caso)
}
