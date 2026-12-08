// CRC-32 con la tabla que genera el build. Una operación por línea en la entrada estándar.
// También lee lo que declara el proyecto en meson.build y build/meson-info/. Este archivo es fijo.
#include "tabla_crc.hpp"

#include <cctype>
#include <cstddef>
#include <cstdint>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

namespace {

std::uint32_t crc32(const std::string& texto) {
    std::uint32_t c = 0xFFFFFFFFU;
    for (const unsigned char byte : texto) {
        c = tabla_crc[(c ^ byte) & (tabla_crc.size() - 1)] ^ (c >> 8);
    }
    return c ^ 0xFFFFFFFFU;
}

std::string lee(const std::string& ruta) {
    std::ifstream archivo(ruta);
    std::ostringstream todo;
    todo << archivo.rdbuf();
    return todo.str();
}

// El trozo de JSON que sigue a `"name": "<nombre>"`, hasta el siguiente `"name"`.
std::string tramo_de(const std::string& json, const std::string& nombre) {
    std::size_t desde = 0;
    while (true) {
        const auto clave = json.find("\"name\"", desde);
        if (clave == std::string::npos) {
            return "";
        }
        const auto abre = json.find('"', json.find(':', clave));
        const auto cierra = json.find('"', abre + 1);
        if (json.substr(abre + 1, cierra - abre - 1) == nombre) {
            const auto siguiente = json.find("\"name\"", cierra);
            return json.substr(cierra, siguiente - cierra);
        }
        desde = cierra;
    }
}

// En un build nativo Meson informa `host` para todo objetivo, lleve o no `native: true`:
// build/meson-info/ no distingue. Lo declarado está en meson.build.
std::string maquina_del_generador() {
    std::istringstream archivo(lee("meson.build"));
    std::string sin_comentarios;
    for (std::string linea; std::getline(archivo, linea);) {
        sin_comentarios += linea.substr(0, linea.find('#'));
    }
    std::erase_if(sin_comentarios, [](const unsigned char c) { return std::isspace(c) != 0; });
    const auto inicio = sin_comentarios.find("executable('generador'");
    if (inicio == std::string::npos) {
        return "sin-generador";
    }
    int abiertos = 0;
    auto fin = sin_comentarios.find('(', inicio);
    do {
        abiertos += sin_comentarios[fin] == '(' ? 1 : sin_comentarios[fin] == ')' ? -1 : 0;
        ++fin;
    } while (abiertos > 0 && fin < sin_comentarios.size());
    const auto llamada = sin_comentarios.substr(inicio, fin - inicio);
    return llamada.find("native:true") != std::string::npos ? "build" : "host";
}

int pruebas_registradas() {
    return tramo_de(lee("build/meson-info/intro-tests.json"), "crc-conocido").empty() ? 0 : 1;
}

std::string responde(const std::string& linea) {
    std::istringstream entrada(linea);
    std::string op;
    entrada >> op;
    if (op == "crc") {
        std::string texto;
        entrada >> texto;
        std::ostringstream hex;
        hex << std::hex << std::setw(8) << std::setfill('0') << crc32(texto);
        return hex.str();
    }
    if (op == "entradas") {
        return std::to_string(tabla_crc.size());
    }
    if (op == "generador") {
        return maquina_del_generador();
    }
    if (op == "pruebas") {
        return std::to_string(pruebas_registradas());
    }
    return "error";
}

}  // namespace

int main(int argc, char** argv) {
    if (argc == 2 && std::string(argv[1]) == "--prueba") {
        return crc32("123456789") == 0xCBF43926U ? 0 : 1;
    }
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::cout << responde(linea) << std::endl;
    }
    return 0;
}
