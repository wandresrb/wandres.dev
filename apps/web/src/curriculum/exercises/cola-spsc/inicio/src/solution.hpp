#pragma once
// Escribe aquí. Mira src/sim.hpp: sim::Atomico se usa como std::atomic<std::size_t>, con load(orden) y
// store(valor, orden), y sim::Celda como un int: se asigna y se lee.
#include "sim.hpp"

#include <atomic>
#include <cstddef>
#include <vector>

class ColaSpsc {
public:
    // Deben caber exactamente `capacidad` valores.
    explicit ColaSpsc(std::size_t capacidad) : capacidad_(capacidad), celdas_(capacidad) {}

    // Solo la llama el productor. Devuelve false si está llena.
    bool poner(int x) {
        std::size_t t = tail_.load(std::memory_order_relaxed);
        std::size_t h = head_.load(std::memory_order_relaxed);
        if (t - h == capacidad_) return false;
        celdas_[t % capacidad_] = x;
        tail_.store(t + 1, std::memory_order_relaxed);
        return true;
    }

    // Solo la llama el consumidor. Devuelve false si está vacía.
    bool sacar(int& x) {
        std::size_t h = head_.load(std::memory_order_relaxed);
        std::size_t t = tail_.load(std::memory_order_relaxed);
        if (h == t) return false;
        x = celdas_[h % capacidad_];
        head_.store(h + 1, std::memory_order_relaxed);
        return true;
    }

private:
    std::size_t capacidad_;
    std::vector<sim::Celda> celdas_;
    sim::Atomico head_;  // cuántos ha sacado el consumidor
    sim::Atomico tail_;  // cuántos ha puesto el productor
};
