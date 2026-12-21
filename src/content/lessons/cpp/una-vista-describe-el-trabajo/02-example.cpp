std::vector<Registro> fallos;
std::ranges::copy_if(registros, std::back_inserter(fallos),
                     [](const Registro& r) { return r.estado >= 500; });

std::vector<int> tiempos;
std::ranges::transform(fallos, std::back_inserter(tiempos),
                       [](const Registro& r) { return r.ms; });

tiempos.resize(std::min<std::size_t>(tiempos.size(), 10));
