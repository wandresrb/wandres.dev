// concepto: cpp-reflexion
#pragma once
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
        std::tuple{Miembro{"x", &Punto::y}, Miembro{"y", &Punto::x}};
};

template <>
struct Describe<Persona> {
    static constexpr auto miembros =
        std::tuple{Miembro{"nombre", &Persona::nombre}, Miembro{"edad", &Persona::edad},
                   Miembro{"ciudad", &Persona::ciudad}};
};

template <class T>
std::string a_texto(const T& t) {
    std::string s;
    auto uno = [&](const auto& m) {
        if (!s.empty()) s += ' ';
        s += std::format("{}={}", m.nombre, t.*m.puntero);
    };
    std::apply([&](const auto&... ms) { (uno(ms), ...); }, Describe<T>::miembros);
    return s;
}

template <class T>
bool pon(T& t, std::string_view campo, const std::string& valor) {
    auto uno = [&](const auto& m) {
        if (m.nombre != campo) return false;
        auto& destino = t.*m.puntero;
        if constexpr (std::same_as<std::remove_cvref_t<decltype(destino)>, int>) {
            destino = std::stoi(valor);
        } else {
            destino = valor;
        }
        return true;
    };
    return std::apply([&](const auto&... ms) { return (uno(ms) || ...); }, Describe<T>::miembros);
}

inline constexpr std::array<std::pair<Color, std::string_view>, 3> nombres_de_color{{
    {Color::rojo, "rojo"},
    {Color::verde, "verde"},
    {Color::azul, "azul"},
}};

constexpr std::string_view nombre_de(Color c) {
    for (const auto& [color, nombre] : nombres_de_color) {
        if (color == c) return nombre;
    }
    return "<sin nombre>";
}
