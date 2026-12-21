class Vigilado {
public:
    ~Vigilado() { registrar_cierre(); }
    Vigilado(const Vigilado&) = default;
    Vigilado& operator=(const Vigilado&) = default;
    Vigilado(Vigilado&&) noexcept = default;
    Vigilado& operator=(Vigilado&&) noexcept = default;
};
