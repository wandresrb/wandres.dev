class Archivo {
public:
    explicit Archivo(const char* ruta)
        : f_(std::fopen(ruta, "w")) {
        if (!f_) throw std::runtime_error("no se pudo abrir");
    }
    ~Archivo() { std::fclose(f_); }

    Archivo(const Archivo&) = delete;
    Archivo& operator=(const Archivo&) = delete;

    std::FILE* get() const { return f_; }

private:
    std::FILE* f_;
};
