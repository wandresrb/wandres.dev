// concepto: cpp-despacho-dinamico
#pragma once
#include <memory>
#include <string>
#include <utility>

class Figura {
    struct Concepto {
        virtual ~Concepto() = default;
        virtual std::unique_ptr<Concepto> clonar() const = 0;
        virtual int area() const = 0;
        virtual std::string nombre() const = 0;
        virtual void escala(int) {}
    };

    template <typename T>
    struct Modelo final : Concepto {
        T valor;
        explicit Modelo(T v) : valor(std::move(v)) {}
        std::unique_ptr<Concepto> clonar() const override {
            return std::make_unique<Modelo>(valor);
        }
        int area() const override { return valor.area(); }
        std::string nombre() const override { return valor.nombre(); }
        void escala(long k) { valor.escala(static_cast<int>(k)); }
    };

    std::unique_ptr<Concepto> p_;

public:
    template <typename T>
    Figura(T v) : p_(std::make_unique<Modelo<T>>(std::move(v))) {}

    Figura(const Figura& o) : p_(o.p_->clonar()) {}
    Figura& operator=(const Figura& o) {
        p_ = o.p_->clonar();
        return *this;
    }
    Figura(Figura&&) noexcept = default;
    Figura& operator=(Figura&&) noexcept = default;

    int area() const { return p_->area(); }
    std::string nombre() const { return p_->nombre(); }
    void escala(int k) { p_->escala(k); }
};
