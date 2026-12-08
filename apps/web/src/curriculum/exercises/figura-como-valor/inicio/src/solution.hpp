#pragma once
// Escribe aquí la clase Figura. No puede depender de Cuadrado ni de Rectangulo: debe aceptar
// cualquier tipo con area(), nombre() y escala(k).
#include <memory>
#include <string>
#include <utility>

class Figura {
    struct Concepto {
        virtual ~Concepto() = default;
        virtual int area() const = 0;
        // Falta lo demás que necesita la interfaz.
    };

    template <typename T>
    struct Modelo final : Concepto {
        T valor;
        explicit Modelo(T v) : valor(std::move(v)) {}
        int area() const override { return valor.area(); }
    };

    std::shared_ptr<Concepto> p_;

public:
    template <typename T>
    Figura(T v) : p_(std::make_shared<Modelo<T>>(std::move(v))) {}

    int area() const { return p_->area(); }
    std::string nombre() const { return ""; }
    void escala(int) {}
};
