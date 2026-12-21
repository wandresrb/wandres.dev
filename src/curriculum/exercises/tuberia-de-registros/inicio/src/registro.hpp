#pragma once
// Una petición servida y un contador de cuántos registros se examinaron. Este archivo es fijo.
#include <string>

struct Registro {
    std::string ruta;
    int ms;
    int estado;
};

class Contador {
public:
    void mira() { ++mirados_; }
    long mirados() const { return mirados_; }

private:
    long mirados_ = 0;
};
