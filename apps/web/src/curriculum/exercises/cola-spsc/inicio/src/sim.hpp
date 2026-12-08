#pragma once
// Un modelo de juguete de la memoria de dos hilos, un productor y un consumidor. No hay hilos reales:
// la sesión dice quién corre en cada operación. `Atomico` se usa como std::atomic<std::size_t> y
// `Celda` como un int compartido sin proteger. La regla del modelo es la del peor caso: lo que escribe
// un hilo en una Celda solo lo ve el otro si hubo una pareja release y acquire de por medio.
// Una máquina real no es siempre tan estricta. Este archivo es fijo.
#include <algorithm>
#include <atomic>
#include <cstddef>
#include <vector>

namespace sim {

enum Hilo { productor = 0, consumidor = 1 };

struct Mundo {
    Hilo hilo = productor;
    int publicado[2] = {0, 0};  // cuántas veces publicó cada hilo con release
    int visto[2] = {0, 0};      // hasta qué publicación del otro hilo ve cada uno
    int pisadas = 0;            // celdas reescritas antes de saber que el consumidor terminó de leerlas
};

inline Mundo& mundo() {
    static Mundo m;
    return m;
}

inline bool libera(std::memory_order o) {
    return o == std::memory_order_release || o == std::memory_order_acq_rel ||
           o == std::memory_order_seq_cst;
}

inline bool adquiere(std::memory_order o) {
    return o == std::memory_order_acquire || o == std::memory_order_acq_rel ||
           o == std::memory_order_seq_cst;
}

class Atomico {
public:
    explicit Atomico(std::size_t v = 0) : valor_(v) {}
    Atomico(const Atomico&) = delete;
    Atomico& operator=(const Atomico&) = delete;

    std::size_t load(std::memory_order o) {
        auto& m = mundo();
        int yo = m.hilo;
        if (yo != autor_ && adquiere(o)) m.visto[yo] = std::max(m.visto[yo], etiqueta_);
        return valor_;
    }

    void store(std::size_t v, std::memory_order o) {
        auto& m = mundo();
        int yo = m.hilo;
        etiqueta_ = libera(o) ? ++m.publicado[yo] : 0;
        autor_ = yo;
        valor_ = v;
    }

private:
    std::size_t valor_;
    int etiqueta_ = 0;
    int autor_ = -1;
};

class Celda {
public:
    Celda& operator=(int v) {
        auto& m = mundo();
        if (!historia_.empty() && (!leida_ || lectura_ >= m.visto[productor])) ++m.pisadas;
        historia_.push_back({m.publicado[productor], v});
        leida_ = false;
        return *this;
    }

    operator int() {
        auto& m = mundo();
        int valor = -1;  // lo que hubiera antes en esa memoria
        for (const Escrita& e : historia_) {
            if (e.publicacion < m.visto[consumidor]) valor = e.valor;
        }
        leida_ = true;
        lectura_ = m.publicado[consumidor];
        return valor;
    }

private:
    struct Escrita {
        int publicacion;
        int valor;
    };

    std::vector<Escrita> historia_;
    bool leida_ = false;
    int lectura_ = 0;
};

}  // namespace sim
