#pragma once
// Lo común del ejercicio. Este archivo es fijo.
#include <string>
#include <utility>

// Lo que devuelve sync_wait.
struct Resultado {
    enum class Canal { valor, error, parada } canal = Canal::parada;
    int valor = 0;
    std::string error;
};

// Un receptor tiene un método por cada forma de terminar.
template <typename R>
concept Receptor = requires(R r, int v, std::string e) {
    r.set_value(v);
    r.set_error(std::move(e));
    r.set_stopped();
};
