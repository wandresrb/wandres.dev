#pragma once
// Un servicio externo y los tipos del libro. Este archivo es fijo.
#include <stdexcept>
#include <string>

// Rechaza los montos mayores que 1000 lanzando una excepción.
inline void auditar(const std::string& cuenta, int monto) {
    if (monto > 1000) throw std::runtime_error("rechazado: " + cuenta);
}

enum class Fallo { vacio, no_numero, negativo };

struct Asiento {
    std::string cuenta;
    int monto;
};
