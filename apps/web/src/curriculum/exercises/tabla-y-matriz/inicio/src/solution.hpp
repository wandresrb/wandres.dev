#pragma once
// Escribe aquí. Lee el enunciado: Tabla necesita un solo método `en`, con deducing this.
#include <cstddef>
#include <string>
#include <utility>
#include <vector>

class Tabla {
public:
    void crea(const std::string& k) {
        claves_.push_back(k);
        valores_.emplace_back();
    }

    // Falta: un solo `en(this Self&& self, k)` que conserve la forma del objeto.
    std::vector<int> en(const std::string&) const { return {}; }

    const std::vector<std::string>& claves() const { return claves_; }

private:
    std::vector<std::string> claves_;
    std::vector<std::vector<int>> valores_;
};

class Matriz {
public:
    Matriz(std::size_t filas, std::size_t columnas)
        : columnas_(columnas), datos_(filas * columnas) {}

    int& operator[](std::size_t, std::size_t) { return datos_.at(0); }  // Falta: la cuenta por filas.
    int operator[](std::size_t, std::size_t) const { return 0; }

    const std::vector<int>& datos() const { return datos_; }

private:
    std::size_t columnas_;
    std::vector<int> datos_;
};
