#pragma once
// Un tipo que cuenta lo que le pasa. Guarda su valor en memoria dinámica, para que usarlo después de
// muerto sea visible para AddressSanitizer. Este archivo es fijo.
#include <utility>
#include <vector>

struct Contador {
    int copias = 0;
    int movimientos = 0;
};

inline Contador& contador() {
    static Contador c;
    return c;
}

class Rastro {
public:
    explicit Rastro(int v) : datos_{v} {}
    Rastro(const Rastro& o) : datos_(o.datos_) { ++contador().copias; }
    Rastro(Rastro&& o) noexcept : datos_(std::move(o.datos_)) { ++contador().movimientos; }
    Rastro& operator=(const Rastro&) = delete;
    Rastro& operator=(Rastro&&) = delete;

    int valor() const { return datos_.at(0); }

private:
    std::vector<int> datos_;
};
