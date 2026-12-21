class Buffer {
public:
    explicit Buffer(std::size_t n) : datos_(new int[n]{}), n_(n) {}
    ~Buffer() { delete[] datos_; }

    Buffer(const Buffer& o) : datos_(new int[o.n_]), n_(o.n_) {
        std::copy_n(o.datos_, n_, datos_);
    }
    Buffer& operator=(const Buffer& o) {
        if (this == &o) return *this;
        Buffer copia(o);               // si falla, *this sigue intacto
        std::swap(datos_, copia.datos_);
        std::swap(n_, copia.n_);
        return *this;                  // copia libera lo viejo
    }

    Buffer(Buffer&& o) noexcept
        : datos_(std::exchange(o.datos_, nullptr)),
          n_(std::exchange(o.n_, 0)) {}
    Buffer& operator=(Buffer&& o) noexcept;   // el paso siguiente

private:
    int* datos_;
    std::size_t n_;
};
