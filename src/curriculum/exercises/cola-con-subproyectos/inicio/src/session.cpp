// Una operación por línea y una línea de salida por operación:
// capacidad → la de la cola; version → la de colas; origen → qué biblioteca de registro se enlazó;
// empuja x → ok o llena; saca → el valor o -; tam → cuántos hay. Este archivo es fijo.
#include <colas.hpp>
#include <registro.hpp>

#include <iostream>
#include <sstream>
#include <string>

int main() {
    colas::Cola cola;
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op, arg;
        in >> op >> arg;
        if (op == "capacidad") {
            std::cout << colas::capacidad << '\n';
        } else if (op == "version") {
            std::cout << colas::version << '\n';
        } else if (op == "origen") {
            std::cout << registro::origen() << '\n';
        } else if (op == "empuja") {
            std::cout << (cola.empuja(arg) ? "ok" : "llena") << '\n';
        } else if (op == "saca") {
            std::cout << cola.saca() << '\n';
        } else if (op == "tam") {
            std::cout << cola.tam() << '\n';
        } else {
            std::cout << "error\n";
        }
        std::cout.flush();
    }
}
