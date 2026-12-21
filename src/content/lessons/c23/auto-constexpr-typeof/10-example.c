#define INTERCAMBIA(x, y)            \
    do {                             \
        typeof_unqual(x) tmp_ = (x); \
        (x) = (y);                   \
        (y) = tmp_;                  \
    } while (0)
