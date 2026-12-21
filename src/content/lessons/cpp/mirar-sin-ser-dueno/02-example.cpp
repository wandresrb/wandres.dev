bool es_comando(const std::string& linea) {
    return linea.starts_with("/");
}

es_comando("/ayuda");     // crea un std::string temporal
