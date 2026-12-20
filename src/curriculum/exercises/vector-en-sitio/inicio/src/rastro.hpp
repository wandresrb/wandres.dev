#pragma once
// Cuenta cuántos objetos están vivos: cada construcción suma y cada destrucción resta. Es fijo.
struct Rastro {
    inline static int vivos = 0;
    int v;

    explicit Rastro(int x) : v(x) { ++vivos; }
    Rastro(const Rastro& o) : v(o.v) { ++vivos; }
    Rastro(Rastro&& o) noexcept : v(o.v) {
        ++vivos;
        o.v = -1;
    }
    Rastro& operator=(const Rastro& o) = default;
    Rastro& operator=(Rastro&& o) noexcept {
        v = o.v;
        o.v = -1;
        return *this;
    }
    ~Rastro() { --vivos; }
};
