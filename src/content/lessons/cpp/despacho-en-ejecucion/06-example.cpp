int total(const std::vector<std::unique_ptr<Figura>>& lista) {
    int suma = 0;
    for (const auto& f : lista) suma += f->area();
    return suma;
}
