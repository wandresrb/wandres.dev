#pragma once
#include <cstddef>
#include <deque>
#include <string>

namespace colas {

inline constexpr std::size_t capacidad = COLAS_CAPACIDAD;
inline constexpr const char* version = "1.2.0";

class Cola {
public:
    bool empuja(const std::string& valor) {
        if (datos_.size() == capacidad) return false;
        datos_.push_back(valor);
        return true;
    }
    std::string saca() {
        if (datos_.empty()) return "-";
        std::string v = datos_.front();
        datos_.pop_front();
        return v;
    }
    std::size_t tam() const { return datos_.size(); }

private:
    std::deque<std::string> datos_;
};

}  // namespace colas
