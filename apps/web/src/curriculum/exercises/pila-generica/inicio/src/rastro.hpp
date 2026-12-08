#pragma once
// Un tipo que cuenta sus copias y movimientos. Este archivo es fijo.
#include <cstddef>
#include <string>
#include <utility>

struct Cuentas {
    int copias = 0;
    int movimientos = 0;
};

inline Cuentas& cuentas() {
    static Cuentas c;
    return c;
}

struct Rastro {
    std::string nombre;

    explicit Rastro(std::string n) : nombre(std::move(n)) {}
    Rastro(std::size_t veces, char letra) : nombre(veces, letra) {}

    Rastro(const Rastro& o) : nombre(o.nombre) { ++cuentas().copias; }
    Rastro(Rastro&& o) noexcept : nombre(std::move(o.nombre)) {
        ++cuentas().movimientos;
        o.nombre.clear();
    }
    Rastro& operator=(const Rastro&) = delete;
    Rastro& operator=(Rastro&&) = delete;
};

struct Caja {
    Rastro r;
    explicit Caja(const Rastro& x) : r(x) {}
    explicit Caja(Rastro&& x) : r(std::move(x)) {}
};
