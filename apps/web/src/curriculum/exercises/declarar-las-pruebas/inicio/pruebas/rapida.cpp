// Sale con 0 si la operación pedida da el resultado esperado.
#include "../src/calc.hpp"

#include <string>

int main(int argc, char** argv) {
    if (argc != 2) return 99;
    std::string op = argv[1];
    if (op == "suma") return calc::suma(2, 3) == 5 ? 0 : 1;
    if (op == "resta") return calc::resta(2, 3) == -1 ? 0 : 1;
    return 99;
}
