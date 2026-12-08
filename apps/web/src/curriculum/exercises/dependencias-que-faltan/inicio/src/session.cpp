// Una operación por línea y una línea de salida por operación:
// dep nombre → si, si Meson encontró esa dependencia externa, o no;
// minilib → su versión; rle texto → el texto comprimido; hilos n → suma de 1 a n, un hilo por número;
// cifrado → con-cifrado o sin-cifrado. Este archivo es fijo.
#include "intro.hpp"

#include <minilib.hpp>

#include <atomic>
#include <iostream>
#include <sstream>
#include <string>
#include <thread>
#include <vector>

static bool encontrada(const std::string& nombre) {
    Json lista = lee_json("build/meson-info/intro-dependencies.json");
    for (const Json& d : lista.lista) {
        auto it = d.objeto.find("name");
        if (it != d.objeto.end() && it->second.texto == nombre) return true;
    }
    return false;
}

static int suma_con_hilos(int n) {
    std::atomic<int> total{0};
    std::vector<std::thread> hilos;
    for (int i = 1; i <= n; ++i) hilos.emplace_back([&total, i] { total += i; });
    for (auto& h : hilos) h.join();
    return total;
}

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op, arg;
        in >> op >> arg;
        if (op == "dep") {
            std::cout << (encontrada(arg) ? "si" : "no") << '\n';
        } else if (op == "minilib") {
            std::cout << minilib::version() << '\n';
        } else if (op == "rle") {
            std::cout << minilib::rle(arg) << '\n';
        } else if (op == "hilos") {
            std::cout << suma_con_hilos(std::stoi(arg)) << '\n';
        } else if (op == "cifrado") {
#ifdef TIENE_CIFRADO
            std::cout << "con-cifrado\n";
#else
            std::cout << "sin-cifrado\n";
#endif
        } else {
            std::cout << "error\n";
        }
        std::cout.flush();
    }
}
