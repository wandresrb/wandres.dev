#pragma once
// Escribe aquí. Mira src/vivos.hpp para ver qué anota Vivo.
#include "vivos.hpp"

#include <cstddef>
#include <memory>
#include <vector>

class Ranura {
public:
    Ranura() = default;
    // Falta: no dejar nada vivo al destruirse. No se copia.
    Ranura(const Ranura&) = delete;
    Ranura& operator=(const Ranura&) = delete;

    void poner(int v) {
        // Falta: destruir lo que hubiera antes.
        objeto_ = std::construct_at(reinterpret_cast<Vivo*>(memoria_), v);
    }

    void quitar() {
        // Falta: destruir el objeto, si lo hay.
    }

    bool llena() const { return objeto_ != nullptr; }
    int valor() const { return objeto_->valor(); }

private:
    alignas(Vivo) std::byte memoria_[sizeof(Vivo)];
    Vivo* objeto_ = nullptr;
};

inline std::vector<int> lecturas(int n, int valor) {
    // Falta: n copias de valor.
    (void)n;
    (void)valor;
    return {};
}

struct Config {
    // Falta: los valores por defecto.
    int puerto;
    int reintentos;
    bool tls;
};

inline Config config_para(int puerto) {
    return Config{.puerto = puerto};
}
