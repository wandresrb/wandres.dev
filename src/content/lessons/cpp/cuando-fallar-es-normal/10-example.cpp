enum class Fallo { vacio, no_numero, negativo };

std::expected<int, Fallo> leer_monto(std::string_view texto) {
    if (texto.empty()) return std::unexpected(Fallo::vacio);

    int n = 0;
    const char* fin = texto.data() + texto.size();
    auto [p, ec] = std::from_chars(texto.data(), fin, n);
    if (ec != std::errc{} || p != fin) return std::unexpected(Fallo::no_numero);
    if (n < 0) return std::unexpected(Fallo::negativo);
    return n;
}
