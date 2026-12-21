#include <fstream>
#include <string>

int main(int argc, char** argv) {
    if (argc != 3) return 2;
    std::ifstream entrada(argv[1]);
    std::ofstream salida(argv[2]);

    std::string nombre;
    int numero;
    std::string casos;
    salida << "#pragma once\nenum class Error {\n";
    while (entrada >> nombre >> numero) {
        salida << "    " << nombre << ",\n";
        casos += "        case Error::" + nombre + ": return "
               + std::to_string(numero) + ";\n";
    }
    salida << "};\n"
           << "inline int numero(Error e) {\n"
           << "    switch (e) {\n" << casos << "    }\n"
           << "    return 0;\n}\n";
}
