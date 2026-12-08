#pragma once
// Los tipos del ejercicio, parecidos a los de <contracts>. Este archivo es fijo.
#include <cstddef>
#include <functional>
#include <string>

inline constexpr std::size_t kCapacidad = 3;

enum class Semantica { ignore, observe, enforce, quick_enforce };
enum class Tipo { pre, post, afirma };

// Lanzarla simula que el programa termina.
struct Terminacion {};

struct Violacion {
    Tipo tipo;
    Semantica semantica;
    std::string texto;
    bool por_excepcion;
};

using Manejador = std::function<void(const Violacion&)>;
