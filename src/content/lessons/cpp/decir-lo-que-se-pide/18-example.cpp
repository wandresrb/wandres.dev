// 1. En lugar de typename
template <Ordenable T>
const T& menor(const T& a, const T& b);

// 2. Cláusula requires tras la lista de parámetros
template <typename T>
    requires Ordenable<T>
const T& menor(const T& a, const T& b);

// 3. Cláusula requires al final de la declaración
template <typename T>
const T& menor(const T& a, const T& b) requires Ordenable<T>;

// 4. Abreviada (C++20): auto restringido
const auto& menor(const Ordenable auto& a, const Ordenable auto& b);
