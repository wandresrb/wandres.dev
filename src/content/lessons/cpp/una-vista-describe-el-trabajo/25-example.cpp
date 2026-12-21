auto tiempos = registros
    | std::views::filter(es_fallo)
    | std::views::transform(&Registro::ms)
    | std::ranges::to<std::vector>();
