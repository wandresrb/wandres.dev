#pragma once
// Escribe aquí. Mira el enunciado: decide qué contenedores usar.
#include <optional>
#include <vector>

struct Tarea {
    int id;
    int prioridad;
};

class Agenda {
public:
    void agrega(int id, int prioridad) { tareas_.push_back({id, prioridad}); }
    bool quita(int) { return false; }
    bool existe(int) { return false; }
    int tamano() const { return static_cast<int>(tareas_.size()); }
    std::optional<int> siguiente() { return std::nullopt; }
    int purga(int) { return 0; }
    std::vector<int> orden() const { return {}; }
    const Tarea* busca(int) const { return nullptr; }

private:
    std::vector<Tarea> tareas_;
};
