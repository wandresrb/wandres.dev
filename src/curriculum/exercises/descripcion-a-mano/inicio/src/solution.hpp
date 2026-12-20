#pragma once
// Escribe aquí. Describe<Punto> y Miembro ya están; falta el resto. Lee el enunciado.
#include "modelos.hpp"

#include <array>
#include <concepts>
#include <format>
#include <string>
#include <string_view>
#include <tuple>
#include <utility>

template <class C, class M>
struct Miembro {
    std::string_view nombre;
    M C::* puntero;
};

template <class T>
struct Describe;

template <>
struct Describe<Punto> {
    static constexpr auto miembros =
        std::tuple{Miembro{"x", &Punto::x}, Miembro{"y", &Punto::y}};
};

// Falta: Describe<Persona>, con sus tres campos.
template <>
struct Describe<Persona> {
    static constexpr auto miembros = std::tuple{Miembro{"nombre", &Persona::nombre}};
};

template <class T>
std::string a_texto(const T&) {
    return "";  // Falta: recorrer Describe<T>::miembros.
}

template <class T>
bool pon(T&, std::string_view, const std::string&) {
    return false;  // Falta: cambiar el campo de ese nombre.
}

constexpr std::string_view nombre_de(Color) {
    return "<sin nombre>";  // Falta: una tabla de enumeradores.
}
