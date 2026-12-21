class Figura {
public:
    virtual ~Figura() = default;
    virtual int area() const = 0;
};

class Cuadrado : public Figura {
public:
    explicit Cuadrado(int l) : l_(l) {}
    int area() const override { return l_ * l_; }
private:
    int l_;
};
