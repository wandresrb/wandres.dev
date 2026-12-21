std::vector<int> tiempos;
for (const Registro& r : registros) {
    if (r.estado >= 500) {
        tiempos.push_back(r.ms);
        if (tiempos.size() == 10) break;
    }
}
