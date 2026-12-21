template <typename T>
class Generador {
public:
    struct promise_type {
        T valor{};
        Generador get_return_object() {
            return Generador(Mango::from_promise(*this));
        }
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
    Generador(Generador&& o) noexcept
        : mango_(std::exchange(o.mango_, {})) {}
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
