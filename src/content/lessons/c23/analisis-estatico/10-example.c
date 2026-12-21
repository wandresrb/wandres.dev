/* clang-tidy: una sola linea, con el check nombrado */
/* NOLINTNEXTLINE(bugprone-sizeof-expression): el tamano del puntero es intencional */
size_t n = sizeof p;

/* cppcheck: mismo principio */
/* cppcheck-suppress memleak ; la propiedad pasa al registro global */
