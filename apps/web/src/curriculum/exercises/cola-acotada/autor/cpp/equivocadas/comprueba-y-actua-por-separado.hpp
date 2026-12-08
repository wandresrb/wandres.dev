// concepto: cpp-carrera-de-datos
#pragma once
#include "sim.hpp"

#include <cstddef>
#include <deque>
#include <mutex>

class ColaAcotada {
public:
    explicit ColaAcotada(std::size_t capacidad) : capacidad_(capacidad) {}

    void poner(int x) {
        std::unique_lock lk(m_);
        no_llena_.wait(lk, [&] { return d_->size() < capacidad_; });
        lk.unlock();
        lk.lock();
        d_->push_back(x);
        lk.unlock();
        no_vacia_.notify_one();
    }

    int sacar() {
        std::unique_lock lk(m_);
        no_vacia_.wait(lk, [&] { return !d_->empty(); });
        int x = d_->front();
        d_->pop_front();
        lk.unlock();
        no_llena_.notify_one();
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
