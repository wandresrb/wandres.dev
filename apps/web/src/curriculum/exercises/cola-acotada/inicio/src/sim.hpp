#pragma once
// Un planificador de mentira: hace reproducible lo que con hilos reales depende del azar. No hay hilos.
// `Cerrojo`, `Condicion` y `Guardado` se usan como std::mutex y std::condition_variable, pero el "otro
// hilo" son pasos que la sesión deja preparados y que corren en dos puntos exactos: cuando alguien
// espera (`al_esperar`) y cuando alguien suelta el cerrojo (`al_soltar`). Este archivo es fijo.
#include <algorithm>
#include <deque>
#include <exception>
#include <functional>
#include <vector>

namespace sim {

// Nadie puede avanzar: un programa real se quedaría colgado para siempre.
struct Atascado {};

struct Plan {
    std::deque<std::function<void()>> al_esperar;
    std::deque<std::function<void()>> al_soltar;
    bool despertar_en_falso = false;
    bool atascado = false;
    int sin_cerrojo = 0;

    bool corre_un_paso() {
        if (al_esperar.empty()) return false;
        auto paso = std::move(al_esperar.front());
        al_esperar.pop_front();
        paso();
        return true;
    }
};

inline Plan& plan() {
    static Plan p;
    return p;
}

class Cerrojo {
public:
    void lock() {
        if (tomado_) throw Atascado{};
        tomado_ = true;
    }
    bool try_lock() {
        if (tomado_) return false;
        tomado_ = true;
        return true;
    }
    void unlock() noexcept {
        tomado_ = false;
        auto& p = plan();
        if (std::uncaught_exceptions() > 0) return;
        while (!p.al_soltar.empty()) {
            auto paso = std::move(p.al_soltar.front());
            p.al_soltar.pop_front();
            try {
                paso();
            } catch (const Atascado&) {
                p.atascado = true;
            }
        }
    }
    bool tomado() const { return tomado_; }

private:
    bool tomado_ = false;
};

class Condicion {
public:
    // Como std::condition_variable::wait: suelta, espera, retoma. Puede volver sin que nadie avise.
    template <class Lock>
    void wait(Lock& lk) {
        bool despierto = false;
        Registro registro(*this, &despierto);
        lk.unlock();
        auto& p = plan();
        while (!despierto) {
            if (p.despertar_en_falso) {
                p.despertar_en_falso = false;
                break;
            }
            if (!p.corre_un_paso()) throw Atascado{};
        }
        lk.lock();
    }

    template <class Lock, class Predicado>
    void wait(Lock& lk, Predicado listo) {
        while (!listo()) wait(lk);
    }

    void notify_one() {
        if (esperando_.empty()) return;
        *esperando_.front() = true;
        esperando_.erase(esperando_.begin());
    }

    void notify_all() {
        for (bool* b : esperando_) *b = true;
        esperando_.clear();
    }

private:
    struct Registro {
        Condicion& c;
        bool* b;
        Registro(Condicion& c_, bool* b_) : c(c_), b(b_) { c.esperando_.push_back(b); }
        ~Registro() { std::erase(c.esperando_, b); }
    };

    std::vector<bool*> esperando_;
};

// Un dato protegido: cuenta cada acceso que ocurre sin el cerrojo tomado.
template <class T>
class Guardado {
public:
    explicit Guardado(const Cerrojo& c) : c_(c) {}
    T* operator->() {
        if (!c_.tomado()) ++plan().sin_cerrojo;
        return &valor_;
    }

private:
    const Cerrojo& c_;
    T valor_;
};

}  // namespace sim
