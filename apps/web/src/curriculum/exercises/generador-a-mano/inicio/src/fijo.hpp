#pragma once
// Piezas fijas del problema: un testigo que cuenta objetos vivos, una tarea y un planificador.
#include <coroutine>
#include <deque>
#include <exception>

inline int& testigos_vivos() {
    static int n = 0;
    return n;
}

// Pon uno como variable local en tus corrutinas: así se ve si el marco se destruye.
struct Testigo {
    Testigo() { ++testigos_vivos(); }
    ~Testigo() { --testigos_vivos(); }
    Testigo(const Testigo&) = delete;
    Testigo& operator=(const Testigo&) = delete;
};

struct Tarea {
    struct promise_type {
        Tarea get_return_object() {
            return {std::coroutine_handle<promise_type>::from_promise(*this)};
        }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_void() {}
        void unhandled_exception() { std::terminate(); }
    };
    std::coroutine_handle<promise_type> mango;
};

class Planificador {
public:
    void encola(std::coroutine_handle<> h) { cola_.push_back(h); }
    void corre() {
        while (!cola_.empty()) {
            auto h = cola_.front();
            cola_.pop_front();
            h.resume();
            if (h.done()) h.destroy();
        }
    }

private:
    std::deque<std::coroutine_handle<>> cola_;
};
