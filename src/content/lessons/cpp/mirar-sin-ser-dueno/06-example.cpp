bool es_comando(std::string_view linea) {
    return linea.starts_with("/");
}

es_comando(s);            // sin copia
es_comando("/ayuda");     // sin copia ni reserva
