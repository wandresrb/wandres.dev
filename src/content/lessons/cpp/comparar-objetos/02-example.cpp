friend bool operator<(const Vieja& a, const Vieja& b) {
    return std::tie(a.x, a.y) < std::tie(b.x, b.y);
}
