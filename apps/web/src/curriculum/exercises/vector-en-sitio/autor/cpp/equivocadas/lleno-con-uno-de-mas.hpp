// concepto: cpp-biblioteca-de-cpp26
#pragma once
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
    ~EnSitio() { clear(); }

    std::size_t size() const { return tam_; }

    T& push_back(T v) {
        if (tam_ > N) throw std::bad_alloc{};
        return construye(std::move(v));
    }

    T* try_push_back(T v) {
        if (tam_ == N) return nullptr;
        return &construye(std::move(v));
    }

    void pop_back() { std::destroy_at(en(--tam_)); }

    void erase(std::size_t i) {
        for (std::size_t j = i + 1; j < tam_; ++j) *en(j - 1) = std::move(*en(j));
        pop_back();
    }

    void clear() {
        while (tam_ > 0) pop_back();
    }

    T& operator[](std::size_t i) { return *en(i); }

private:
    T* crudo(std::size_t i) { return reinterpret_cast<T*>(memoria_ + i * sizeof(T)); }
    T* en(std::size_t i) { return std::launder(crudo(i)); }

    T& construye(T&& v) {
        T* p = std::construct_at(crudo(tam_), std::move(v));
        ++tam_;
        return *p;
    }

    alignas(T) std::byte memoria_[N * sizeof(T)];
    std::size_t tam_ = 0;
};
