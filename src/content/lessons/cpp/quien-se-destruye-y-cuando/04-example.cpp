struct Direccion {};
struct Socket { explicit Socket(Direccion) {} };
struct Sesion { explicit Sesion(Socket&) {} };

class Conexion {
    Socket socket_;       // se construye primero, se destruye al final
    Sesion sesion_;       // usa socket_ al cerrarse
public:
    explicit Conexion(Direccion d) : socket_(d), sesion_(socket_) {}
};
