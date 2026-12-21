class Registro {
    const int id_;
    std::string& destino_;
public:
    Registro(int id, std::string& d) : id_(id), destino_(d) {}
};
