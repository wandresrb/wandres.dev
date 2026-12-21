// concepto: cpp-invalidacion-de-iteradores
#pragma once
#include <map>
#include <optional>
#include <set>
#include <utility>
#include <vector>

struct Tarea {
    int id;
    int prioridad;
};

class Agenda {
public:
    void agrega(int id, int prioridad) {
        auto [it, nueva] = tareas_.try_emplace(id, Tarea{id, prioridad});
        if (!nueva) {
            cola_.erase(clave(it->second));
            it->second.prioridad = prioridad;
        }
        cola_.insert(clave(it->second));
    }

    bool quita(int id) {
        auto it = tareas_.find(id);
        if (it == tareas_.end()) return false;
        cola_.erase(clave(it->second));
        tareas_.erase(it);
        return true;
    }

    bool existe(int id) { return tareas_.contains(id); }
    int tamano() const { return static_cast<int>(tareas_.size()); }

    std::optional<int> siguiente() {
        if (cola_.empty()) return std::nullopt;
        int id = cola_.begin()->second;
        quita(id);
        return id;
    }

    int purga(int umbral) {
        int n = 0;
        for (auto it = tareas_.begin(); it != tareas_.end(); ++it) {
            if (it->second.prioridad < umbral) {
                cola_.erase(clave(it->second));
                it = tareas_.erase(it);
                ++n;
                if (it == tareas_.end()) break;
            }
        }
        return n;
    }

    std::vector<int> orden() const {
        std::vector<int> ids;
        ids.reserve(cola_.size());
        for (const auto& par : cola_) ids.push_back(par.second);
        return ids;
    }

    const Tarea* busca(int id) const {
        auto it = tareas_.find(id);
        return it == tareas_.end() ? nullptr : &it->second;
    }

private:
    static std::pair<int, int> clave(const Tarea& t) { return {-t.prioridad, t.id}; }

    std::map<int, Tarea> tareas_;
    std::set<std::pair<int, int>> cola_;
};
