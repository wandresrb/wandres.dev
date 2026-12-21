fun longitud(s: String?): Int {
    if (s == null) fallar("nulo")
    return s.length      // smart cast a String: la otra rama no vuelve
}
