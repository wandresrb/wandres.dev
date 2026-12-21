#pragma once
// Escribe aquí. Un módulo que se importa sin haberse declarado cuenta como módulo sin imports.
#include <map>
#include <set>
#include <string>
#include <vector>

class Grafo {
public:
    void modulo(const std::string& nombre, const std::vector<std::string>& importa) {
        (void)nombre;
        (void)importa;
    }

    // Módulos en orden de compilación, separados por un espacio.
    std::string orden() const { return "-"; }

    // Lo que se puede compilar a la vez, con " | " entre tandas.
    std::string tandas() const { return "-"; }

    // Lo que hay que recompilar si cambia la interfaz de m, en orden de compilación.
    std::string recompila(const std::string& m) const {
        (void)m;
        return "-";
    }
};
