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
        if (std::ranges::find(claves_, k) != claves_.end()) return;
        claves_.push_back(k);
        valores_.emplace_back();
    }

    template <class Self>
    auto&& en(this Self&& self, const std::string& k) {
        auto it = std::ranges::find(self.claves_, k);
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
        : columnas_(columnas), datos_(filas * columnas) {}

    int& operator[](std::size_t f, std::size_t c) { return datos_[f * columnas_ + c]; }
    int operator[](std::size_t f, std::size_t c) const { return datos_[f * columnas_ + c]; }

    const std::vector<int>& datos() const { return datos_; }

private:
    std::size_t columnas_;
    std::vector<int> datos_;
};
