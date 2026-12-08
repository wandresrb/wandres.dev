// concepto: cpp-medir-rendimiento
#pragma once
#include "memoria.hpp"

#include <algorithm>
#include <cstdint>
#include <deque>
#include <map>
#include <string>
#include <vector>

class Sombra {
public:
    std::uint64_t reserva(std::uint64_t n) {
        const std::uint64_t r = redondea(n);
        std::uint64_t d = 0;
        auto it = std::ranges::find_if(libres_, [&](std::uint64_t x) {
            return redondea(bloques_.at(x).n) == r;
        });
        if (it != libres_.end()) {
            d = *it;
            libres_.erase(it);
        } else {
            d = cursor_ + kZonaRoja;
            cursor_ = d + r;
        }
        bloques_[d] = {n, true};
        pinta(d, n);
        return d;
    }

    std::string libera(std::uint64_t dir) {
        auto it = bloques_.find(dir);
        if (it == bloques_.end()) return "bad-free";
        if (!it->second.vivo) return "double-free";
        it->second.vivo = false;
        const std::uint64_t r = redondea(it->second.n);
        for (std::uint64_t g = dir >> 3; g < (dir + r) >> 3; ++g) mapa_[g] = kLiberada;
        cuarentena_.push_back(dir);
        if (cuarentena_.size() > kCuarentena) {
            libres_.push_back(cuarentena_.front());
            cuarentena_.pop_front();
        }
        return "ok";
    }

    std::string lee(std::uint64_t dir, int t) {
        const std::uint64_t fin = dir + static_cast<std::uint64_t>(t) - 1;
        for (std::uint64_t g = dir >> 3; g <= fin >> 3; ++g) {
            const unsigned char s = sombra(g << 3);
            if (s == 0) continue;
            if (s == kLiberada) return "heap-use-after-free";
            if (s == kRoja) return "heap-buffer-overflow";
            if ((std::min(fin, (g << 3) + 7) & 7) >= s) return "heap-buffer-overflow";
        }
        return "ok";
    }

    unsigned char sombra(std::uint64_t dir) const {
        auto it = mapa_.find(dir >> 3);
        return it == mapa_.end() ? kRoja : it->second;
    }

private:
    struct Bloque {
        std::uint64_t n = 0;
        bool vivo = false;
    };

    static std::uint64_t redondea(std::uint64_t n) { return (n + 7) / 8 * 8; }

    void pinta(std::uint64_t d, std::uint64_t n) {
        for (std::uint64_t i = 0; i < n / 8; ++i) mapa_[(d >> 3) + i] = 0;
        if (n % 8 != 0) mapa_[(d >> 3) + n / 8] = static_cast<unsigned char>(n % 8);
    }

    std::map<std::uint64_t, unsigned char> mapa_;
    std::map<std::uint64_t, Bloque> bloques_;
    std::deque<std::uint64_t> cuarentena_;
    std::vector<std::uint64_t> libres_;
    std::uint64_t cursor_ = kBase;
};

inline long mediana(std::vector<long> v) {
    long suma = 0;
    for (long x : v) suma += x;
    return suma / static_cast<long>(v.size());
}

inline long percentil(std::vector<long> v, int p) {
    std::ranges::sort(v);
    const std::size_t n = v.size();
    const std::size_t pos = (static_cast<std::size_t>(p) * n + 99) / 100;
    return v[pos - 1];
}
