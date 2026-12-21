fun String?.longitudSegura(): Int {
    if (this == null) return 0
    return length          // aqui this ya es String, no String?
}
