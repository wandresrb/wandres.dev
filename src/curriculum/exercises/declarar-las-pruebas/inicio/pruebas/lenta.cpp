// Comprueba una suma larga y deja el resultado en un archivo compartido.
#include "../src/calc.hpp"

#include <fstream>

int main() {
    long total = 0;
    for (int i = 0; i < 1000; ++i) total = calc::suma(static_cast<int>(total), 1);
    std::ofstream("compartido.txt") << total << '\n';
    return total == 1000 ? 0 : 1;
}
