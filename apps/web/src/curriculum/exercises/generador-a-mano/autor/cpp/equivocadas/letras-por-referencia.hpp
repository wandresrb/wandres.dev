// concepto: cpp-marco-de-corrutina
#pragma once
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
    Generador(Generador&& o) noexcept : mango_(std::exchange(o.mango_, {})) {}
    Generador& operator=(Generador&& o) noexcept {
        if (this != &o) {
            if (mango_) mango_.destroy();
            mango_ = std::exchange(o.mango_, {});
        }
        return *this;
    }
    Generador(const Generador&) = delete;
    Generador& operator=(const Generador&) = delete;
    ~Generador() {
        if (mango_) mango_.destroy();
    }

    bool siguiente() {
        mango_.resume();
        return !mango_.done();
    }
    const T& actual() const { return mango_.promise().valor; }

private:
    Mango mango_;
};

inline Generador<int> rango(int a, int b) {
    Testigo t;
    for (int i = a; i < b; ++i) co_yield i;
}

inline Generador<long> fibonacci() {
    Testigo t;
    long a = 0;
    long b = 1;
    while (true) {
        co_yield a;
        a = std::exchange(b, a + b);
    }
}

inline Generador<char> letras(const std::string& s) {
    for (char c : s) co_yield c;
}

struct Ceder {
    Planificador& plan;
    bool await_ready() const noexcept { return false; }
    void await_suspend(std::coroutine_handle<> h) { plan.encola(h); }
    void await_resume() const noexcept {}
};
