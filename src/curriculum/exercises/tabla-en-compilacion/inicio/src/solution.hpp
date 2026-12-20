#pragma once
// Escribe aquí. Lee el enunciado: lo que debe correr al compilar no puede depender de la ejecución.
#include <array>
#include <cstdint>
#include <string>
#include <string_view>

inline std::array<std::uint32_t, 256> crear_tabla() {
    std::array<std::uint32_t, 256> t{};
    // Falta: el bucle que llena la tabla, y que esta función pueda correr al compilar.
    return t;
}

inline const auto TABLA = crear_tabla();

inline std::uint32_t crc32(std::string_view s) {
    std::uint32_t c = 0xFFFFFFFFu;
    for (unsigned char b : s) c = TABLA[(c ^ b) & 0xFF] ^ (c >> 8);
    return c ^ 0xFFFFFFFFu;
}

template <typename... Ts>
int suma(Ts...) {
    return 0;
}

template <typename... Ts>
int resta(Ts...) {
    return 0;
}

template <typename... Ts>
std::string une(std::string_view, Ts...) {
    return "";
}

template <typename... Ts>
bool todos_positivos(Ts...) {
    return false;
}
