#pragma once
// Escribe aquí. Mira src/tipos.hpp para ver los tipos de prueba.
#include <concepts>
#include <cstddef>
#include <string>

template <typename T>
concept Ordenable = true;  // Falta decir qué se pide.

template <typename T>
concept Entero = std::integral<T>;  // Cuidado: esto admite bool.

template <typename T>
concept Numero = true;

template <typename C>
concept Contenedor = true;

template <typename T>
const T& menor(const T& a, const T& b) {
    return b < a ? b : a;
}

std::string describe(const auto&) {
    return "otro";  // Faltan las otras tres versiones.
}

std::size_t cuanto(const auto&) {
    return 1;  // Falta preguntar por size().
}
