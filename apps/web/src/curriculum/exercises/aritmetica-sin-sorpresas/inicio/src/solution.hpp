#pragma once
// Estas funciones funcionan con números pequeños. Corrígelas para que ninguna tenga comportamiento
// indefinido con ninguna entrada. La prueba corre con UBSan: si se dispara, el programa termina.
#include <climits>
#include <cstddef>
#include <cstdint>
#include <optional>

// a + b, o vacío si el resultado no cabe en un int.
inline std::optional<int> suma_segura(int a, int b) {
    int r = a + b;
    if ((b > 0 && r < a) || (b < 0 && r > a)) return std::nullopt;
    return r;
}

// La media de a y b, redondeada hacia a.
inline int media(int a, int b) { return (a + b) / 2; }

// El valor absoluto, que puede no caber en un int.
inline unsigned valor_absoluto(int a) { return static_cast<unsigned>(a < 0 ? -a : a); }

// v desplazado n bits a la izquierda. Si n es 32 o más, da 0.
inline std::uint32_t desplaza(std::uint32_t v, unsigned n) { return v << n; }

// Los cuatro bytes que empiezan en datos + d, como un uint32_t en el orden de la máquina.
inline std::uint32_t leer_u32(const unsigned char* datos, std::size_t d) {
    return *reinterpret_cast<const std::uint32_t*>(datos + d);
}
