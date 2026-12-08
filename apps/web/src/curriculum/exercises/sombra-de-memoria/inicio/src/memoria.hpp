#pragma once
// Constantes de la memoria simulada. Este archivo es fijo.
#include <cstddef>
#include <cstdint>

inline constexpr std::uint64_t kBase = 4096;       // la primera dirección de la memoria simulada
inline constexpr std::uint64_t kZonaRoja = 16;     // bytes prohibidos antes de cada bloque
inline constexpr std::size_t kCuarentena = 2;      // cuántos bloques liberados no se reutilizan
inline constexpr unsigned char kRoja = 0xfa;       // sombra de una zona roja
inline constexpr unsigned char kLiberada = 0xfd;   // sombra de un bloque liberado
