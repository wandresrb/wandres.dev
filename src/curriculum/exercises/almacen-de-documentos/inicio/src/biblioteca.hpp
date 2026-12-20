#pragma once
// Un documento que cuenta cuántas veces se cargó y cuántos siguen vivos. Este archivo es fijo.
#include <string>

struct Contadores {
    int cargas = 0;
    int vivos = 0;
};

inline Contadores& contadores() {
    static Contadores c;
    return c;
}

inline std::string texto_de(const std::string& nombre) {
    if (nombre == "corto") return "uno dos tres";
    if (nombre == "espacios") return "  hola   mundo ";
    if (nombre == "vacio") return "";
    return nombre + " es un documento bastante largo para que no quepa en el objeto";
}

struct Documento {
    std::string nombre;
    std::string texto;

    explicit Documento(std::string n) : nombre(std::move(n)), texto(texto_de(nombre)) {
        ++contadores().cargas;
        ++contadores().vivos;
    }
    ~Documento() { --contadores().vivos; }

    Documento(const Documento&) = delete;
    Documento& operator=(const Documento&) = delete;
};
