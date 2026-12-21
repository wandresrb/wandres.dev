class Archivo {
public:
    static std::expected<Archivo, std::error_code> abrir(const char* ruta);
private:
    explicit Archivo(std::FILE* f);
};
