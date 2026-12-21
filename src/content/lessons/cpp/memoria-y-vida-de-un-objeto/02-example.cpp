struct Usuario {
    std::string nombre;
    int edad;
};

auto* u = static_cast<Usuario*>(std::malloc(sizeof(Usuario)));
u->nombre = "Ana";
