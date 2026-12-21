struct Timeout<F> {
    futuro: F,       // ¡debe permanecer pinchado para llamar a su poll!
    expirado: bool,  // dato corriente, no necesita estar pinchado
}
