#pragma once
// Escribe aquí. Usa algoritmos de <algorithm> y <numeric> en vez de bucles para buscar y ordenar.
#include <algorithm>
#include <numeric>
#include <string>
#include <vector>

struct Jugador {
    std::string nombre;
    int puntos = 0;
    double bono = 0;
};

inline std::vector<std::string> mejores(const std::vector<Jugador>&, int) { return {}; }

inline int quita_menores(std::vector<Jugador>&, int) { return 0; }

inline int cuantos_entre(const std::vector<Jugador>&, int, int) { return 0; }

inline std::vector<int> distintos(const std::vector<Jugador>&) { return {}; }

inline double suma_bonos(const std::vector<Jugador>&) { return 0; }

inline int cuenta_pares(const std::vector<Jugador>&) { return 0; }

inline auto hace_contador(int inicio, int) {
    return [inicio] { return inicio; };
}
