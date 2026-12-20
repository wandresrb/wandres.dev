#pragma once
// Escribe aquí. Las funciones marcadas están sin terminar: lee el enunciado.
#include <cstddef>
#include <memory>
#include <new>
#include <utility>

template <class T, std::size_t N>
class EnSitio {
public:
    EnSitio() = default;
    EnSitio(const EnSitio&) = delete;
    EnSitio& operator=(const EnSitio&) = delete;
    ~EnSitio() {}  // Falta: destruir los elementos que queden.

    std::size_t size() const { return tam_; }

    T& push_back(T v) {
        // Falta: lanzar std::bad_alloc si está lleno, y construir en vez de asignar.
        T* p = crudo(tam_);
        *p = std::move(v);
        ++tam_;
        return *p;
    }

    T* try_push_back(T) { return nullptr; }  // Falta.

    void pop_back() { --tam_; }  // Falta: destruir el último.

    void erase(std::size_t) {}  // Falta.

    void clear() { tam_ = 0; }  // Falta: destruir cada elemento.

    T& operator[](std::size_t i) { return *en(i); }

private:
    T* crudo(std::size_t i) { return reinterpret_cast<T*>(memoria_ + i * sizeof(T)); }
    T* en(std::size_t i) { return std::launder(crudo(i)); }

    alignas(T) std::byte memoria_[N * sizeof(T)];
    std::size_t tam_ = 0;
};
