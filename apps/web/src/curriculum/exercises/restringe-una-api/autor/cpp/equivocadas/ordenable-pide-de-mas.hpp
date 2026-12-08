// concepto: cpp-restricciones
#pragma once
#include <concepts>
#include <cstddef>
#include <string>

template <typename T>
concept Ordenable = requires(const T a, const T b) {
    { a < b } -> std::convertible_to<bool>;
    { a == b } -> std::convertible_to<bool>;
};

template <typename T>
concept Entero = std::integral<T> && !std::same_as<T, bool>;

template <typename T>
concept Numero = Entero<T> || std::floating_point<T>;

template <typename C>
concept Contenedor = requires(const C c) {
    typename C::value_type;
    c.begin();
    c.end();
    { c.size() } -> std::convertible_to<std::size_t>;
};

template <Ordenable T>
const T& menor(const T& a, const T& b) {
    return b < a ? b : a;
}

std::string describe(const Entero auto&) { return "entero"; }
std::string describe(const Numero auto&) { return "numero"; }
std::string describe(const Contenedor auto&) { return "contenedor"; }
std::string describe(const auto&) { return "otro"; }

template <typename T>
std::size_t cuanto(const T& x) {
    if constexpr (requires { x.size(); }) {
        return x.size();
    } else {
        return 1;
    }
}
