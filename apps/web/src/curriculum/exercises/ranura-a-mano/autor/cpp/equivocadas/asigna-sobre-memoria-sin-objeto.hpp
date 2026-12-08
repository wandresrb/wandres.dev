// concepto: cpp-tiempo-de-vida
#pragma once
#include "vivos.hpp"

#include <cstddef>
#include <memory>
#include <vector>

class Ranura {
public:
    Ranura() = default;
    ~Ranura() { quitar(); }
    Ranura(const Ranura&) = delete;
    Ranura& operator=(const Ranura&) = delete;

    void poner(int v) {
        quitar();
        objeto_ = reinterpret_cast<Vivo*>(memoria_);
        *objeto_ = Vivo(v);
    }

    void quitar() {
        if (objeto_) {
            std::destroy_at(objeto_);
            objeto_ = nullptr;
        }
    }

    bool llena() const { return objeto_ != nullptr; }
    int valor() const { return objeto_->valor(); }

private:
    alignas(Vivo) std::byte memoria_[sizeof(Vivo)];
    Vivo* objeto_ = nullptr;
};

inline std::vector<int> lecturas(int n, int valor) {
    return std::vector<int>(n, valor);
}

struct Config {
    int puerto = 8080;
    int reintentos = 3;
    bool tls = false;
};

inline Config config_para(int puerto) {
    return Config{.puerto = puerto};
}
