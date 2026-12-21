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

struct Ceder {
    Planificador& plan;
    bool await_ready() const noexcept { return false; }
    void await_suspend(std::coroutine_handle<> h) { plan.encola(h); }
    void await_resume() const noexcept {}
};

Tarea trabajador(Planificador& plan, char nombre, int pasos) {
    for (int i = 1; i <= pasos; ++i) {
        std::printf("%c%d ", nombre, i);
        co_await Ceder{plan};
    }
}

Planificador plan;
plan.encola(trabajador(plan, 'a', 2).mango);
plan.encola(trabajador(plan, 'b', 3).mango);
plan.corre();
