#pragma once
// Tres figuras que no heredan de nada y no saben que existe Figura. Este archivo es fijo.
#include <string>

inline int& vivos() {
    static int n = 0;
    return n;
}

// Cuenta los objetos vivos, también las copias.
struct Vivo {
    Vivo() { ++vivos(); }
    Vivo(const Vivo&) { ++vivos(); }
    Vivo& operator=(const Vivo&) = default;
    ~Vivo() { --vivos(); }
};

struct Cuadrado {
    int lado;
    Vivo vivo{};
    int area() const { return lado * lado; }
    std::string nombre() const { return "cuadrado"; }
    void escala(int k) { lado *= k; }
};

struct Rectangulo {
    int ancho;
    int alto;
    Vivo vivo{};
    int area() const { return ancho * alto; }
    std::string nombre() const { return "rectangulo"; }
    void escala(int k) {
        ancho *= k;
        alto *= k;
    }
};
