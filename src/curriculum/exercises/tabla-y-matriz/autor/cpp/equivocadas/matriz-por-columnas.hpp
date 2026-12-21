// concepto: cpp-biblioteca-de-cpp23
#pragma once
#include <algorithm>
#include <cstddef>
#include <string>
#include <utility>
#include <vector>

class Tabla {
public:
    void crea(const std::string& k) {
        auto it = std::ranges::lower_bound(claves_, k);
        if (it != claves_.end() && *it == k) return;
        auto i = it - claves_.begin();
        claves_.insert(it, k);
        valores_.insert(valores_.begin() + i, std::vector<int>{});
    }

    template <class Self>
    auto&& en(this Self&& self, const std::string& k) {
        auto it = std::ranges::lower_bound(self.claves_, k);
        auto i = static_cast<std::size_t>(it - self.claves_.begin());
        return std::forward_like<Self>(self.valores_[i]);
    }

    const std::vector<std::string>& claves() const { return claves_; }

private:
    std::vector<std::string> claves_;
    std::vector<std::vector<int>> valores_;
};

class Matriz {
public:
    Matriz(std::size_t filas, std::size_t columnas)
        : filas_(filas), datos_(filas * columnas) { (void)columnas; }

    int& operator[](std::size_t f, std::size_t c) { return datos_[c * filas_ + f]; }
    int operator[](std::size_t f, std::size_t c) const { return datos_[c * filas_ + f]; }

    const std::vector<int>& datos() const { return datos_; }

private:
    std::size_t filas_;
    std::vector<int> datos_;
};
