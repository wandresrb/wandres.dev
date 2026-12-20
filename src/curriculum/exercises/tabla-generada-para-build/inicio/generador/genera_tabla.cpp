// Escribe tabla_crc.hpp. Corre durante el build, en la máquina que compila.
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <iostream>

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "uso: genera_tabla <entradas> <salida>\n";
        return 1;
    }
    const int entradas = std::atoi(argv[1]);
    std::ofstream salida(argv[2]);
    salida << "#pragma once\n#include <array>\n#include <cstdint>\n\n";
    salida << "constexpr std::array<std::uint32_t, " << entradas << "> tabla_crc = {\n";
    for (int i = 0; i < entradas; ++i) {
        auto c = static_cast<std::uint32_t>(i);
        for (int bit = 0; bit < 8; ++bit) {
            c = (c & 1U) != 0 ? 0xEDB88320U ^ (c >> 1) : c >> 1;
        }
        salida << "    " << c << "U,\n";
    }
    salida << "};\n";
    return salida ? 0 : 1;
}
