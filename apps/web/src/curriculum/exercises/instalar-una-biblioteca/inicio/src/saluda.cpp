#include <saludo.hpp>

#include <iostream>

int main(int argc, char** argv) {
    std::cout << saludo::saluda(argc > 1 ? argv[1] : "mundo") << '\n';
}
