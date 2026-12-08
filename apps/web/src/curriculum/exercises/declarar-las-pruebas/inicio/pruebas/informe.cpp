// Escribe su resultado en formato TAP.
#include "../src/calc.hpp"

#include <iostream>

int main() {
    std::cout << "1..2\n";
    std::cout << (calc::suma(1, 1) == 2 ? "ok" : "not ok") << " 1 suma\n";
    std::cout << (calc::resta(1, 1) == 0 ? "ok" : "not ok") << " 2 resta\n";
}
