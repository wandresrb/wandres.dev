#pragma once
// Escribe aquí. Mira src/canales.hpp. just ya está hecho: sigue esa forma.
#include "canales.hpp"

#include <exception>
#include <string>
#include <utility>

struct Just {
    int v;

    template <Receptor R>
    struct Op {
        int v;
        R r;
        void start() { r.set_value(v); }
    };

    template <Receptor R>
    Op<R> connect(R r) const {
        return Op<R>{v, std::move(r)};
    }
};

inline Just just(int v) { return Just{v}; }

// Al arrancar, termina con set_error(e).
inline Just just_error(std::string e) {
    (void)e;
    return Just{0};
}

// Al arrancar, termina con set_stopped().
inline Just just_stopped() { return Just{0}; }

// Si s entrega un valor, llama a f y entrega su resultado. Si f lanza, set_error(e.what()).
template <typename S, typename F>
auto then(S s, F f) {
    (void)f;
    return s;
}

// Si s termina con error, entrega f(error) como valor. Si f lanza, set_error(e.what()).
template <typename S, typename F>
auto upon_error(S s, F f) {
    (void)f;
    return s;
}

// Si s entrega un valor, f devuelve un sender que se conecta y se arranca.
template <typename S, typename F>
auto let_value(S s, F f) {
    (void)f;
    return s;
}

// Conecta, arranca y devuelve cómo terminó.
template <typename S>
Resultado sync_wait(const S& s) {
    (void)s;
    return Resultado{};
}
