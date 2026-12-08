// Lee archivos con líneas «nombre valor» y escribe una tabla de C++.
// Uso: gen_tabla salida.hpp salida.cpp entrada...
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

int main(int argc, char** argv) {
    if (argc < 4) {
        std::cerr << "uso: gen_tabla salida.hpp salida.cpp entrada...\n";
        return 2;
    }
    std::vector<std::pair<std::string, std::string>> filas;
    for (int i = 3; i < argc; ++i) {
        std::ifstream entrada(argv[i]);
        if (!entrada) {
            std::cerr << "no se pudo leer " << argv[i] << "\n";
            return 1;
        }
        std::string nombre, valor;
        while (entrada >> nombre >> valor) filas.emplace_back(nombre, valor);
    }
    std::ofstream hpp(argv[1]);
    hpp << "#pragma once\n"
        << "struct Fila { const char* nombre; const char* valor; };\n"
        << "extern const Fila tabla[];\n"
        << "inline constexpr int filas = " << filas.size() << ";\n";
    std::ofstream cpp(argv[2]);
    cpp << "#include \"tabla.hpp\"\n"
        << "const Fila tabla[] = {\n";
    for (const auto& [nombre, valor] : filas) {
        cpp << "    {\"" << nombre << "\", \"" << valor << "\"},\n";
    }
    cpp << "};\n";
}
