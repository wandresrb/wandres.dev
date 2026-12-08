// concepto: cpp-orden-de-memoria
#pragma once
#include "sim.hpp"

#include <atomic>
#include <cstddef>
#include <vector>

class ColaSpsc {
public:
    explicit ColaSpsc(std::size_t capacidad) : capacidad_(capacidad), celdas_(capacidad) {}

    bool poner(int x) {
        std::size_t t = tail_.load(std::memory_order_relaxed);
        std::size_t h = head_.load(std::memory_order_acquire);
        if (t - h + 1 == capacidad_) return false;
        celdas_[t % capacidad_] = x;
        tail_.store(t + 1, std::memory_order_release);
        return true;
    }

    bool sacar(int& x) {
        std::size_t h = head_.load(std::memory_order_relaxed);
        std::size_t t = tail_.load(std::memory_order_acquire);
        if (h == t) return false;
        x = celdas_[h % capacidad_];
        head_.store(h + 1, std::memory_order_release);
        return true;
    }

private:
    std::size_t capacidad_;
    std::vector<sim::Celda> celdas_;
    sim::Atomico head_;
    sim::Atomico tail_;
};
