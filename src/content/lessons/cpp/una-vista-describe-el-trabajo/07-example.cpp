auto tiempos = registros
    | std::views::filter([](const Registro& r) { return r.estado >= 500; })
    | std::views::transform(&Registro::ms)
    | std::views::take(10);

for (int ms : tiempos) mostrar(ms);
