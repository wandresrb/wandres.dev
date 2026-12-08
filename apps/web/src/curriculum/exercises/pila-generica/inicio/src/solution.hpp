#pragma once
// Escribe aquí. Mira src/rastro.hpp para ver Rastro y Caja.
#include "rastro.hpp"

#include <cstddef>
#include <utility>
#include <vector>

template <typename T>
class Pila {
public:
    Pila() { datos_.reserve(16); }

    static int creadas() { return 0; }
    static void reinicia_creadas() {}

    void push(const T& v) { datos_.push_back(v); }
    void push(T&& v) { datos_.push_back(v); }

    template <typename... Args>
    T& emplace(Args&&... args) {
        T temporal(args...);
        datos_.push_back(temporal);
        return datos_.back();
    }

    T pop() {
        T v = datos_.back();
        datos_.pop_back();
        return v;
    }

    std::size_t tam() const { return datos_.size(); }

private:
    std::vector<T> datos_;
};

template <typename T, typename... Args>
T fabrica(Args&&... args) {
    return T(args...);
}
