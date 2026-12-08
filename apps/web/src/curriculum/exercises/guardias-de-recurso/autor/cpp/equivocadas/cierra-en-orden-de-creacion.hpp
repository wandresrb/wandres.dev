// concepto: cpp-orden-de-destruccion
#pragma once
#include "sistema.hpp"

#include <functional>
#include <stdexcept>
#include <utility>

class Recurso {
public:
    Recurso() : id_(sistema::abrir()) {}
    ~Recurso() { sistema::cerrar(id_); }
    Recurso(const Recurso&) = delete;
    Recurso& operator=(const Recurso&) = delete;

private:
    int id_;
};

inline void trabajo(int n, int falla) {
    std::vector<int> ids;
    int nivel = n;
    bool fallo = false;
    while (nivel >= 1 && !fallo) {
        ids.push_back(sistema::abrir());
        fallo = nivel == falla;
        --nivel;
    }
    for (int id : ids) sistema::cerrar(id);
    if (fallo) throw std::runtime_error("fallo");
}

class AlSalir {
public:
    explicit AlSalir(std::function<void()> accion) : accion_(std::move(accion)) {}
    ~AlSalir() {
        if (activa_) accion_();
    }
    AlSalir(const AlSalir&) = delete;
    AlSalir& operator=(const AlSalir&) = delete;
    void cancelar() { activa_ = false; }

private:
    std::function<void()> accion_;
    bool activa_ = true;
};

inline void retirar(int& saldo, int monto, bool falla) {
    saldo -= monto;
    AlSalir deshacer([&] { saldo += monto; });
    if (falla) throw std::runtime_error("fallo");
    deshacer.cancelar();
}
