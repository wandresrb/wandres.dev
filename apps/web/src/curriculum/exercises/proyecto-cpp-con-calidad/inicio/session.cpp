// Una operación por línea en la entrada estándar. Lee lo que declara el proyecto en
// build/meson-info/. Este archivo es fijo.
#include "texto.hpp"

#include <cstddef>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>

#if defined(__SANITIZE_ADDRESS__)
#define CON_ASAN 1
#elif defined(__has_feature)
#if __has_feature(address_sanitizer)
#define CON_ASAN 1
#endif
#endif

namespace {

constexpr bool con_asan =
#ifdef CON_ASAN
    true;
#else
    false;
#endif

std::string lee(const std::string& ruta) {
    std::ifstream archivo(ruta);
    std::ostringstream todo;
    todo << archivo.rdbuf();
    return todo.str();
}

// El objeto JSON `{...}` que contiene `"name": "<nombre>"`. Estos objetos no anidan llaves.
std::string objeto_de(const std::string& json, const std::string& nombre) {
    std::size_t desde = 0;
    while (true) {
        const auto clave = json.find("\"name\"", desde);
        if (clave == std::string::npos) {
            return "";
        }
        const auto abre = json.find('"', json.find(':', clave));
        const auto cierra = json.find('"', abre + 1);
        if (json.substr(abre + 1, cierra - abre - 1) == nombre) {
            const auto inicio = json.rfind('{', clave);
            return json.substr(inicio, json.find('}', cierra) - inicio);
        }
        desde = cierra;
    }
}

// El valor de una opción: sin comillas, tal como está en el JSON.
std::string opcion(const std::string& nombre) {
    const auto objeto = objeto_de(lee("build/meson-info/intro-buildoptions.json"), nombre);
    const auto clave = objeto.find("\"value\"");
    if (clave == std::string::npos) {
        return "-";
    }
    auto inicio = objeto.find_first_not_of(" :", clave + 7);
    auto fin = objeto.find_first_of(",}", inicio);
    if (objeto[inicio] == '"') {
        inicio += 1;
        fin = objeto.find('"', inicio);
    }
    return objeto.substr(inicio, fin - inicio);
}

std::string responde(const std::string& linea) {
    std::istringstream entrada(linea);
    std::string op;
    std::string argumento;
    entrada >> op >> argumento;
    if (op == "parte") {
        return std::to_string(partir(argumento, ',').size());
    }
    if (op == "estandar") {
        return __cplusplus > 202002L ? "23" : "20";
    }
    if (op == "estandar-heredado") {
        return std::to_string(estandar_heredado());
    }
    if (op == "asan") {
        return con_asan ? "si" : "no";
    }
    if (op == "opcion") {
        return opcion(argumento);
    }
    if (op == "pruebas") {
        return objeto_de(lee("build/meson-info/intro-tests.json"), "unidades").empty() ? "0" : "1";
    }
    return "error";
}

}  // namespace

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::cout << responde(linea) << std::endl;
    }
    return 0;
}
