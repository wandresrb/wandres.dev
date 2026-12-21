#pragma once
// Escribe aquí. Mira src/sistema.hpp para ver qué ofrece la API.
#include "sistema.hpp"

#include <functional>
#include <stdexcept>

class Recurso {
public:
    Recurso() : id_(sistema::abrir()) {}
    // Falta: cerrar al destruirse y prohibir la copia.

private:
    int id_;
};

inline void trabajo(int n, int falla) {
    Recurso r;
    if (n == falla) throw std::runtime_error("fallo");
    if (n > 1) trabajo(n - 1, falla);
}

class AlSalir {
public:
    explicit AlSalir(std::function<void()> accion) : accion_(std::move(accion)) {}
    // Falta: ejecutar la acción al destruirse, salvo que se haya cancelado.
    void cancelar() {}

private:
    std::function<void()> accion_;
};

inline void retirar(int& saldo, int monto, bool falla) {
    saldo -= monto;
    if (falla) throw std::runtime_error("fallo");
}
