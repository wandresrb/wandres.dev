// concepto: cpp-reenvio-perfecto
#pragma once
#include "rastro.hpp"

#include <cstddef>
#include <utility>
#include <vector>

template <typename T>
class Pila {
public:
    Pila() {
        datos_.reserve(16);
        ++creadas_;
    }

    static int creadas() { return creadas_; }
    static void reinicia_creadas() { creadas_ = 0; }

    void push(const T& v) { datos_.push_back(v); }
    void push(T&& v) { datos_.push_back(std::move(v)); }

    template <typename... Args>
    T& emplace(Args&&... args) {
        return datos_.emplace_back(T(std::forward<Args>(args)...));
    }

    T pop() {
        T v = std::move(datos_.back());
        datos_.pop_back();
        return v;
    }

    std::size_t tam() const { return datos_.size(); }

private:
    static inline int creadas_ = 0;
    std::vector<T> datos_;
};

template <typename T, typename... Args>
T fabrica(Args&&... args) {
    return T(std::forward<Args>(args)...);
}
