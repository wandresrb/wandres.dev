template <typename T>
std::size_t cuanto(const T& x) {
    if constexpr (requires { x.size(); }) {
        return x.size();
    } else {
        return 1;
    }
}

cuanto(std::string("hola"));   // 4
cuanto(5);                     // 1
