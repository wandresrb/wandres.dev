using Figura3 = std::variant<Circulo3, Cuadrado3>;

int area(const Figura3& f) {
    return std::visit([](const auto& x) { return x.area(); }, f);
}
