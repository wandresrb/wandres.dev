#pragma once
// Lee los archivos JSON que Meson deja en build/meson-info/. Este archivo es fijo: no hace falta leerlo.
#include <algorithm>
#include <cctype>
#include <cstring>
#include <fstream>
#include <sstream>
#include <string>
#include <utility>
#include <vector>

namespace info {

struct Valor {
    std::string texto;  // una cadena, o true, false, null o un número tal como vienen
    std::vector<Valor> lista;
    std::vector<std::pair<std::string, Valor>> campos;

    const Valor* campo(const std::string& nombre) const {
        for (const auto& par : campos) {
            if (par.first == nombre) return &par.second;
        }
        return nullptr;
    }
};

class Lector {
public:
    explicit Lector(std::string texto) : t_(std::move(texto)) {}

    Valor valor() {
        blancos();
        Valor v;
        if (i_ >= t_.size()) return v;
        if (t_[i_] == '{') {
            ++i_;
            blancos();
            while (i_ < t_.size() && t_[i_] != '}') {
                std::string clave = cadena();
                blancos();
                ++i_;  // los dos puntos
                v.campos.emplace_back(clave, valor());
                blancos();
                if (i_ < t_.size() && t_[i_] == ',') ++i_;
                blancos();
            }
            ++i_;
        } else if (t_[i_] == '[') {
            ++i_;
            blancos();
            while (i_ < t_.size() && t_[i_] != ']') {
                v.lista.push_back(valor());
                blancos();
                if (i_ < t_.size() && t_[i_] == ',') ++i_;
                blancos();
            }
            ++i_;
        } else if (t_[i_] == '"') {
            v.texto = cadena();
        } else {
            while (i_ < t_.size() && !std::strchr(",]} \n\t\r", t_[i_])) v.texto += t_[i_++];
        }
        return v;
    }

private:
    void blancos() {
        while (i_ < t_.size() && std::isspace(static_cast<unsigned char>(t_[i_]))) ++i_;
    }

    std::string cadena() {
        std::string s;
        ++i_;  // la comilla
        while (i_ < t_.size() && t_[i_] != '"') {
            if (t_[i_] == '\\' && i_ + 1 < t_.size()) ++i_;
            s += t_[i_++];
        }
        ++i_;
        return s;
    }

    std::string t_;
    std::size_t i_ = 0;
};

inline Valor lee(const std::string& archivo) {
    std::ifstream f("build/meson-info/" + archivo);
    std::ostringstream texto;
    texto << f.rdbuf();
    return Lector(texto.str()).valor();
}

inline const Valor* busca(const Valor& lista, const std::string& nombre) {
    for (const auto& v : lista.lista) {
        const Valor* n = v.campo("name");
        if (n && n->texto == nombre) return &v;
    }
    return nullptr;
}

inline std::string base(const std::string& ruta) {
    auto barra = ruta.find_last_of("/\\");
    return barra == std::string::npos ? ruta : ruta.substr(barra + 1);
}

inline std::vector<std::string> fuentes(const Valor& objetivo) {
    std::vector<std::string> salida;
    if (const Valor* grupos = objetivo.campo("target_sources")) {
        for (const auto& grupo : grupos->lista) {
            if (const Valor* lista = grupo.campo("sources")) {
                for (const auto& s : lista->lista) salida.push_back(base(s.texto));
            }
        }
    }
    std::sort(salida.begin(), salida.end());
    return salida;
}

inline std::string une(const std::vector<std::string>& v) {
    if (v.empty()) return "-";
    std::string s;
    for (const auto& x : v) {
        if (!s.empty()) s += ' ';
        s += x;
    }
    return s;
}

}  // namespace info
