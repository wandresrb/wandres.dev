class Dibujable {
    struct Concepto {
        virtual ~Concepto() = default;
        virtual std::unique_ptr<Concepto> clonar() const = 0;
        virtual int area() const = 0;
    };

    template <typename T>
    struct Modelo final : Concepto {
        T valor;
        explicit Modelo(T v) : valor(std::move(v)) {}
        std::unique_ptr<Concepto> clonar() const override {
            return std::make_unique<Modelo>(valor);
        }
        int area() const override { return valor.area(); }
    };

    std::unique_ptr<Concepto> p_;

public:
    template <typename T>
    Dibujable(T v) : p_(std::make_unique<Modelo<T>>(std::move(v))) {}

    Dibujable(const Dibujable& o) : p_(o.p_->clonar()) {}
    Dibujable& operator=(const Dibujable& o) {
        p_ = o.p_->clonar();
        return *this;
    }
    Dibujable(Dibujable&&) noexcept = default;
    Dibujable& operator=(Dibujable&&) noexcept = default;

    int area() const { return p_->area(); }
};
