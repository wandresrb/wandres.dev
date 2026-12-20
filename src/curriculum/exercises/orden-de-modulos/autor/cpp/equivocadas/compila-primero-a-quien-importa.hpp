// concepto: cpp-modulos
#pragma once
#include <algorithm>
#include <map>
#include <set>
#include <string>
#include <vector>

class Grafo {
public:
    void modulo(const std::string& nombre, const std::vector<std::string>& importa) {
        importa_[nombre] = std::set<std::string>(importa.begin(), importa.end());
        for (const auto& m : importa) importa_[m];
    }

    std::string orden() const {
        std::vector<std::vector<std::string>> t;
        if (!por_tandas(t, false)) return "ciclo";
        std::string s;
        for (const auto& grupo : t) {
            for (const auto& m : grupo) {
                if (!s.empty()) s += ' ';
                s += m;
            }
        }
        return s.empty() ? "-" : s;
    }

    std::string tandas() const {
        std::vector<std::vector<std::string>> t;
        if (!por_tandas(t, true)) return "ciclo";
        std::string s;
        for (const auto& grupo : t) {
            if (!s.empty()) s += " | ";
            for (std::size_t i = 0; i < grupo.size(); ++i) {
                if (i > 0) s += ' ';
                s += grupo[i];
            }
        }
        return s.empty() ? "-" : s;
    }

    std::string recompila(const std::string& m) const {
        std::vector<std::vector<std::string>> t;
        if (!por_tandas(t, false)) return "ciclo";
        if (!importa_.count(m)) return "-";
        std::set<std::string> sucios{m};
        std::string s;
        for (const auto& grupo : t) {
            for (const auto& x : grupo) {
                const auto& suyos = importa_.at(x);
                bool toca = sucios.count(x) > 0;
                for (const auto& i : suyos) toca = toca || sucios.count(i) > 0;
                if (!toca) continue;
                sucios.insert(x);
                if (!s.empty()) s += ' ';
                s += x;
            }
        }
        return s;
    }

private:
    bool por_tandas(std::vector<std::vector<std::string>>& salida, bool juntos) const {
        std::map<std::string, int> faltan;
        std::map<std::string, std::vector<std::string>> quienes;
        for (const auto& [m, suyos] : importa_) {
            (void)suyos;
            faltan[m];
        }
        for (const auto& [m, suyos] : importa_) {
            for (const auto& i : suyos) {
                ++faltan[i];
                quienes[m].push_back(i);
            }
        }
        std::set<std::string> listos;
        for (const auto& [m, n] : faltan) {
            if (n == 0) listos.insert(m);
        }
        std::size_t hechos = 0;
        while (!listos.empty()) {
            std::vector<std::string> grupo;
            if (juntos) {
                grupo.assign(listos.begin(), listos.end());
            } else {
                grupo.push_back(*listos.begin());
            }
            for (const auto& m : grupo) listos.erase(m);
            for (const auto& m : grupo) {
                ++hechos;
                for (const auto& q : quienes[m]) {
                    if (--faltan[q] == 0) listos.insert(q);
                }
            }
            salida.push_back(grupo);
        }
        return hechos == importa_.size();
    }

    std::map<std::string, std::set<std::string>> importa_;
};
