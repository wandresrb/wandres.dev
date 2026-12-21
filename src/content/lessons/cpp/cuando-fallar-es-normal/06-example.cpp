std::optional<int> saldo_de(const std::map<std::string, int>& m,
                            const std::string& cuenta) {
    auto it = m.find(cuenta);
    if (it == m.end()) return std::nullopt;
    return it->second;
}
