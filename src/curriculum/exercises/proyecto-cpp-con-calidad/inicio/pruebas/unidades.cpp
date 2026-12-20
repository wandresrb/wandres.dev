#include "texto.hpp"

int main() {
    return partir("a,b,c", ',').size() == 3 && partir("", ',').size() == 1 ? 0 : 1;
}
