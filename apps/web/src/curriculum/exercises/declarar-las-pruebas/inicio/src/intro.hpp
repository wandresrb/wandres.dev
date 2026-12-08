#pragma once
// Un lector de JSON mínimo, para leer lo que Meson declara en build/meson-info/. Este archivo es fijo.
#include <cctype>
#include <fstream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

struct Json {
    enum class Tipo { Nulo, Bool, Numero, Texto, Lista, Objeto };
    Tipo tipo = Tipo::Nulo;
    bool booleano = false;
    std::string texto;
    std::vector<Json> lista;
    std::map<std::string, Json> objeto;
};

class Lector {
public:
    explicit Lector(std::string s) : s_(std::move(s)) {}
    Json valor() {
        blanco();
        char c = s_[i_];
        if (c == '{') return objeto();
        if (c == '[') return lista();
        if (c == '"') {
            Json j;
            j.tipo = Json::Tipo::Texto;
            j.texto = cadena();
            return j;
        }
        Json j;
        std::size_t inicio = i_;
        while (i_ < s_.size() && !std::isspace(static_cast<unsigned char>(s_[i_])) &&
               s_[i_] != ',' && s_[i_] != ']' && s_[i_] != '}') {
            ++i_;
        }
        j.texto = s_.substr(inicio, i_ - inicio);
        if (j.texto == "true" || j.texto == "false") {
            j.tipo = Json::Tipo::Bool;
            j.booleano = j.texto == "true";
        } else if (j.texto != "null") {
            j.tipo = Json::Tipo::Numero;
        }
        return j;
    }

private:
    void blanco() {
        while (i_ < s_.size() && std::isspace(static_cast<unsigned char>(s_[i_]))) ++i_;
    }
    std::string cadena() {
        std::string r;
        ++i_;
        while (s_[i_] != '"') {
            if (s_[i_] == '\\') ++i_;
            r += s_[i_++];
        }
        ++i_;
        return r;
    }
    Json lista() {
        Json j;
        j.tipo = Json::Tipo::Lista;
        ++i_;
        blanco();
        while (s_[i_] != ']') {
            j.lista.push_back(valor());
            blanco();
            if (s_[i_] == ',') ++i_;
            blanco();
        }
        ++i_;
        return j;
    }
    Json objeto() {
        Json j;
        j.tipo = Json::Tipo::Objeto;
        ++i_;
        blanco();
        while (s_[i_] != '}') {
            std::string clave = cadena();
            blanco();
            ++i_;  // los dos puntos
            j.objeto[clave] = valor();
            blanco();
            if (s_[i_] == ',') ++i_;
            blanco();
        }
        ++i_;
        return j;
    }

    std::string s_;
    std::size_t i_ = 0;
};

inline Json lee_json(const std::string& ruta) {
    std::ifstream f(ruta);
    std::stringstream t;
    t << f.rdbuf();
    return Lector(t.str()).valor();
}
