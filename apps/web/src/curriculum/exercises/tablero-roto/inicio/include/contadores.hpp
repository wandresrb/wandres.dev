#pragma once
#include <cstddef>
#include <cstdint>

// El tamaño de Contador depende de esta macro: quien lo usa debe verla igual que la biblioteca.
#ifdef CONTADORES_ANCHO_64
using Entero = std::int64_t;
#else
using Entero = std::int32_t;
#endif

struct Contador {
    Entero valor = 0;
    Entero maximo = 0;
};

// El tamaño de Contador que vio la biblioteca al compilarse.
std::size_t tamano_en_la_biblioteca();

void sumar(Contador& contador, Entero cantidad);
