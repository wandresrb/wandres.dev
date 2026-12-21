Generador<std::string> lineas(std::istream& in) {
    std::string linea;
    while (std::getline(in, linea)) co_yield linea;
}
