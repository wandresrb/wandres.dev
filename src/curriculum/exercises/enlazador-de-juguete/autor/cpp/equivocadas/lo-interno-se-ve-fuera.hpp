// concepto: cpp-regla-de-una-definicion
#pragma once
#include <algorithm>
#include <map>
#include <set>
#include <string>
#include <utility>
#include <vector>

class Enlazador {
public:
    void define(const std::string& unidad, const std::string& simbolo, const std::string& clase) {
        defs_[unidad][simbolo] = clase;
    }

    void usa(const std::string& unidad, const std::string& simbolo) {
        usos_.insert({unidad, simbolo});
    }

    std::string enlaza(const std::vector<std::string>& orden) {
        auto clase_en = [&](const std::string& u, const std::string& s) -> std::string {
            auto it = defs_.find(u);
            if (it == defs_.end()) return "";
            auto jt = it->second.find(s);
            return jt == it->second.end() ? "" : jt->second;
        };
        std::set<std::string> nombres;
        for (const auto& u : orden) {
            auto it = defs_.find(u);
            if (it == defs_.end()) continue;
            for (const auto& [s, c] : it->second) nombres.insert(s);
        }
        for (const auto& s : nombres) {
            int fuertes = 0;
            for (const auto& u : orden) fuertes += clase_en(u, s) == "fuerte";
            if (fuertes > 1) return "error duplicado " + s;
        }
        std::string salida;
        for (const auto& [u, s] : usos_) {
            if (std::find(orden.begin(), orden.end(), u) == orden.end()) continue;
            std::string destino;
            if (clase_en(u, s) == "interno") {
                destino = u;
            } else {
                for (const auto& v : orden) {
                    if (clase_en(v, s) == "fuerte") {
                        destino = v;
                        break;
                    }
                }
                if (destino.empty()) {
                    for (const auto& v : orden) {
                        if (clase_en(v, s) == "debil" || clase_en(v, s) == "interno") {
                            destino = v;
                            break;
                        }
                    }
                }
            }
            if (destino.empty()) return "error indefinido " + s;
            if (!salida.empty()) salida += ' ';
            salida += u + ":" + s + "=" + destino;
        }
        return salida.empty() ? "-" : salida;
    }

private:
    std::map<std::string, std::map<std::string, std::string>> defs_;
    std::set<std::pair<std::string, std::string>> usos_;
};
