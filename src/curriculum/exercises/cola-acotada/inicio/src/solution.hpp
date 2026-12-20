#pragma once
// Escribe aquí. Mira src/sim.hpp: sim::Cerrojo y sim::Condicion se usan como std::mutex y
// std::condition_variable. El dato va en un sim::Guardado: se accede con d_->size().
#include "sim.hpp"

#include <cstddef>
#include <deque>
#include <mutex>

class ColaAcotada {
public:
    explicit ColaAcotada(std::size_t capacidad) : capacidad_(capacidad) {}

    // Si está llena, espera a que haya sitio.
    void poner(int x) {
        std::scoped_lock guardia(m_);
        d_->push_back(x);
    }

    // Si está vacía, espera a que haya un valor.
    int sacar() {
        std::scoped_lock guardia(m_);
        int x = d_->front();
        d_->pop_front();
        return x;
    }

    std::size_t tam() {
        std::scoped_lock guardia(m_);
        return d_->size();
    }

private:
    sim::Cerrojo m_;
    sim::Condicion no_llena_;
    sim::Condicion no_vacia_;
    sim::Guardado<std::deque<int>> d_{m_};
    std::size_t capacidad_;
};
