// Una operación por línea y una línea de salida por operación:
// suma a b y resta a b → el resultado de la biblioteca; cuantas → pruebas declaradas;
// prueba nombre → lo que Meson declara de esa prueba, o - si no existe. Este archivo es fijo.
#include "calc.hpp"
#include "intro.hpp"

#include <iostream>
#include <sstream>
#include <string>

static std::string describe(const std::string& nombre) {
    Json lista = lee_json("build/meson-info/intro-tests.json");
    for (const Json& p : lista.lista) {
        if (p.objeto.at("name").texto != nombre) continue;
        std::string suites;
        for (const Json& s : p.objeto.at("suite").lista) {
            // Meson antepone el nombre del proyecto: «calc:rapida».
            suites += (suites.empty() ? "" : ",") + s.texto.substr(s.texto.find(':') + 1);
        }
        std::string args;
        const auto& cmd = p.objeto.at("cmd").lista;
        for (std::size_t i = 1; i < cmd.size(); ++i) {
            args += (args.empty() ? "" : ",") + cmd[i].texto;
        }
        return "suite=" + suites + " tiempo=" + p.objeto.at("timeout").texto +
               " paralela=" + (p.objeto.at("is_parallel").booleano ? "si" : "no") +
               " protocolo=" + p.objeto.at("protocol").texto +
               " args=" + (args.empty() ? "-" : args);
    }
    return "-";
}

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op;
        in >> op;
        if (op == "suma" || op == "resta") {
            int a = 0, b = 0;
            in >> a >> b;
            std::cout << (op == "suma" ? calc::suma(a, b) : calc::resta(a, b)) << '\n';
        } else if (op == "cuantas") {
            std::cout << lee_json("build/meson-info/intro-tests.json").lista.size() << '\n';
        } else if (op == "prueba") {
            std::string nombre;
            in >> nombre;
            std::cout << describe(nombre) << '\n';
        } else {
            std::cout << "error\n";
        }
        std::cout.flush();
    }
}
