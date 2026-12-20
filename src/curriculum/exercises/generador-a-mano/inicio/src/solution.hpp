#pragma once
// Escribe aquí. Mira src/fijo.hpp para ver Testigo, Tarea y Planificador.
#include "fijo.hpp"

#include <coroutine>
#include <exception>
#include <string>
#include <utility>

template <typename T>
class Generador {
public:
    struct promise_type {
        T valor{};
        Generador get_return_object() { return Generador(Mango::from_promise(*this)); }
        // Falta decidir qué devuelven estos dos.
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(T v) {
            valor = std::move(v);
            return {};
        }
        void return_void() {}
        void unhandled_exception() { std::terminate(); }
    };
    using Mango = std::coroutine_handle<promise_type>;

    explicit Generador(Mango m) : mango_(m) {}
    // Falta: mover, prohibir copiar y destruir el marco.

    // Retoma la corrutina. Devuelve verdadero si entregó un valor nuevo.
    bool siguiente() { return false; }
    const T& actual() const { return mango_.promise().valor; }

private:
    Mango mango_;
};

// Entrega a, a + 1, ..., b - 1. Lleva un Testigo local.
inline Generador<int> rango(int a, int b) {
    (void)a;
    (void)b;
    co_return;
}

// Entrega 0, 1, 1, 2, 3, 5, ... sin fin. Lleva un Testigo local.
inline Generador<long> fibonacci() { co_return; }

// Entrega cada letra de s.
inline Generador<char> letras(std::string s) {
    (void)s;
    co_return;
}

// Cede el turno: se detiene siempre y se pone al final de la cola del planificador.
struct Ceder {
    Planificador& plan;
    bool await_ready() const noexcept { return true; }
    void await_suspend(std::coroutine_handle<>) {}
    void await_resume() const noexcept {}
};
