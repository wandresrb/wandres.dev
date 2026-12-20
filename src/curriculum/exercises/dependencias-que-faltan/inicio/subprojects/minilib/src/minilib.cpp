#include <minilib.hpp>

namespace minilib {

std::string version() { return "2.1.0"; }

std::string rle(const std::string& texto) {
    std::string r;
    for (std::size_t i = 0; i < texto.size();) {
        std::size_t j = i;
        while (j < texto.size() && texto[j] == texto[i]) ++j;
        r += texto[i];
        r += std::to_string(j - i);
        i = j;
    }
    return r;
}

}  // namespace minilib
