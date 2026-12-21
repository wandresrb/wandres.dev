let dado = 4;
let texto = match dado {
    1 => "uno",
    2 => "dos",
    3 | 4 | 5 => "en medio",     // or-pattern: varios valores, un brazo
    6 => "seis",
    _ => "imposible en un dado", // comodín: captura el resto
};
