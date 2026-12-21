struct CierraArchivo {
    void operator()(std::FILE* f) const { std::fclose(f); }
};
using ArchivoC = std::unique_ptr<std::FILE, CierraArchivo>;

ArchivoC f(std::fopen("x.txt", "r"));
