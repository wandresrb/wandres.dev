template <typename T>
class Pila {
public:
    template <typename... Args>
    T& emplace(Args&&... args) {
        return datos_.emplace_back(std::forward<Args>(args)...);
    }
private:
    std::vector<T> datos_;
};

Pila<std::string> p;
p.emplace(5, 'x');       // construye "xxxxx" dentro del vector
p.emplace("hola");       // sin crear un std::string aparte
