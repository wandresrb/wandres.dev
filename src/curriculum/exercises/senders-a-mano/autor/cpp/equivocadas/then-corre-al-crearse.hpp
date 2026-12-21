// concepto: cpp-senders
#pragma once
#include "canales.hpp"

#include <exception>
#include <string>
#include <utility>

struct Just {
    int v;

    template <Receptor R>
    struct Op {
        int v;
        R r;
        void start() { r.set_value(v); }
    };

    template <Receptor R>
    Op<R> connect(R r) const {
        return Op<R>{v, std::move(r)};
    }
};

inline Just just(int v) { return Just{v}; }

struct JustError {
    std::string e;

    template <Receptor R>
    struct Op {
        std::string e;
        R r;
        void start() { r.set_error(std::move(e)); }
    };

    template <Receptor R>
    Op<R> connect(R r) const {
        return Op<R>{e, std::move(r)};
    }
};

inline JustError just_error(std::string e) { return JustError{std::move(e)}; }

struct JustStopped {
    template <Receptor R>
    struct Op {
        R r;
        void start() { r.set_stopped(); }
    };

    template <Receptor R>
    Op<R> connect(R r) const {
        return Op<R>{std::move(r)};
    }
};

inline JustStopped just_stopped() { return {}; }

template <typename S>
Resultado sync_wait(const S& s);

struct Hecho {
    Resultado r;

    template <Receptor R>
    struct Op {
        Resultado res;
        R r;
        void start() {
            if (res.canal == Resultado::Canal::valor) r.set_value(res.valor);
            else if (res.canal == Resultado::Canal::error) r.set_error(res.error);
            else r.set_stopped();
        }
    };

    template <Receptor R>
    Op<R> connect(R rc) const {
        return Op<R>{r, std::move(rc)};
    }
};

template <typename S, typename F>
struct Then {
    S s;
    F f;

    template <Receptor R>
    struct Rc {
        F f;
        R r;
        void set_value(int v) {
            int w = 0;
            try {
                w = f(v);
            } catch (const std::exception& e) {
                r.set_error(e.what());
                return;
            }
            r.set_value(w);
        }
        void set_error(std::string e) { r.set_error(std::move(e)); }
        void set_stopped() { r.set_stopped(); }
    };

    template <Receptor R>
    auto connect(R r) const {
        return s.connect(Rc<R>{f, std::move(r)});
    }
};

template <typename S, typename F>
auto then(S s, F f) {
    return Hecho{sync_wait(Then<S, F>{std::move(s), std::move(f)})};
}

template <typename S, typename F>
struct UponError {
    S s;
    F f;

    template <Receptor R>
    struct Rc {
        F f;
        R r;
        void set_value(int v) { r.set_value(v); }
        void set_error(std::string e) {
            int w = 0;
            try {
                w = f(std::move(e));
            } catch (const std::exception& x) {
                r.set_error(x.what());
                return;
            }
            r.set_value(w);
        }
        void set_stopped() { r.set_stopped(); }
    };

    template <Receptor R>
    auto connect(R r) const {
        return s.connect(Rc<R>{f, std::move(r)});
    }
};

template <typename S, typename F>
auto upon_error(S s, F f) {
    return UponError<S, F>{std::move(s), std::move(f)};
}

template <typename S, typename F>
struct LetValue {
    S s;
    F f;

    template <Receptor R>
    struct Rc {
        F f;
        R r;
        void set_value(int v) {
            auto op = f(v).connect(std::move(r));
            op.start();
        }
        void set_error(std::string e) { r.set_error(std::move(e)); }
        void set_stopped() { r.set_stopped(); }
    };

    template <Receptor R>
    auto connect(R r) const {
        return s.connect(Rc<R>{f, std::move(r)});
    }
};

template <typename S, typename F>
auto let_value(S s, F f) {
    return LetValue<S, F>{std::move(s), std::move(f)};
}

struct Caja {
    Resultado* out;
    void set_value(int v) {
        out->canal = Resultado::Canal::valor;
        out->valor = v;
    }
    void set_error(std::string e) {
        out->canal = Resultado::Canal::error;
        out->error = std::move(e);
    }
    void set_stopped() { out->canal = Resultado::Canal::parada; }
};

template <typename S>
Resultado sync_wait(const S& s) {
    Resultado r;
    auto op = s.connect(Caja{&r});
    op.start();
    return r;
}
