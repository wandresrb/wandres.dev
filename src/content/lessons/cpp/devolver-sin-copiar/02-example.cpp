struct T {
    int v;
    explicit T(int x) : v(x) { std::println("construye {}", v); }
    T(const T& o) : v(o.v) { std::println("copia {}", v); }
    T(T&& o) noexcept : v(o.v) { std::println("mueve {}", v); }
    ~T() { std::println("destruye {}", v); }
};
