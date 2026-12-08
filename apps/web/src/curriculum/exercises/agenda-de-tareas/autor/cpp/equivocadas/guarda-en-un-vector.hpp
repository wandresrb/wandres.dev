// concepto: cpp-invalidacion-de-iteradores
#pragma once
#include <algorithm>
#include <optional>
#include <vector>

struct Tarea {
    int id;
    int prioridad;
};

class Agenda {
public:
    void agrega(int id, int prioridad) {
        if (auto* t = encuentra(id)) {
            t->prioridad = prioridad;
        } else {
            tareas_.push_back({id, prioridad});
        }
    }

    bool quita(int id) {
        auto it = std::find_if(tareas_.begin(), tareas_.end(), [&](const Tarea& t) { return t.id == id; });
        if (it == tareas_.end()) return false;
        tareas_.erase(it);
        return true;
    }

    bool existe(int id) { return encuentra(id) != nullptr; }
    int tamano() const { return static_cast<int>(tareas_.size()); }

    std::optional<int> siguiente() {
        auto ids = orden();
        if (ids.empty()) return std::nullopt;
        quita(ids.front());
        return ids.front();
    }

    int purga(int umbral) {
        return static_cast<int>(std::erase_if(tareas_, [&](const Tarea& t) { return t.prioridad < umbral; }));
    }

    std::vector<int> orden() const {
        auto copia = tareas_;
        std::sort(copia.begin(), copia.end(), [](const Tarea& a, const Tarea& b) {
            if (a.prioridad != b.prioridad) return a.prioridad > b.prioridad;
            return a.id < b.id;
        });
        std::vector<int> ids;
        for (const auto& t : copia) ids.push_back(t.id);
        return ids;
    }

    const Tarea* busca(int id) const {
        for (const auto& t : tareas_)
            if (t.id == id) return &t;
        return nullptr;
    }

private:
    Tarea* encuentra(int id) {
        for (auto& t : tareas_)
            if (t.id == id) return &t;
        return nullptr;
    }

    std::vector<Tarea> tareas_;
};
