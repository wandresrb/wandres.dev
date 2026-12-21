template <typename F>
double mide_ms(F f, int veces = 9) {
    std::vector<double> t;
    for (int i = 0; i < veces; ++i) {
        auto a = std::chrono::steady_clock::now();
        f();
        auto b = std::chrono::steady_clock::now();
        t.push_back(std::chrono::duration<double, std::milli>(b - a).count());
    }
    std::ranges::sort(t);
    return t[t.size() / 2];
}
