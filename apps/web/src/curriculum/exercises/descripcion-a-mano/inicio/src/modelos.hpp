#pragma once
// Los tipos que se describen. Este archivo es fijo.
#include <string>

struct Punto {
    int x = 0;
    int y = 0;
};

struct Persona {
    std::string nombre;
    int edad = 0;
    std::string ciudad;
};

enum class Color { rojo, verde, azul };
