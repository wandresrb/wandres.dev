#pragma once
// Un tipo que anota cada vida. Este archivo es fijo.
#include <string>

struct Registro {
    int vivos = 0;
    std::string bitacora;
};

inline Registro& registro() {
    static Registro r;
    return r;
}

inline void anota(char signo, int valor) {
    auto& b = registro().bitacora;
    if (!b.empty()) b += ' ';
    b += signo;
    b += std::to_string(valor);
}

class Vivo {
public:
    explicit Vivo(int v) : valor_(v) {
        ++registro().vivos;
        anota('+', valor_);
    }
    ~Vivo() {
        --registro().vivos;
        anota('-', valor_);
    }
    Vivo(const Vivo&) = delete;
    Vivo& operator=(const Vivo& o) {
        valor_ = o.valor_;
        anota('=', valor_);
        return *this;
    }
    int valor() const { return valor_; }

private:
    int valor_;
};
