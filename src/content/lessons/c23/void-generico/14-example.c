#define maximo(a, b) _Generic((a),  \
    int:    max_int,                \
    long:   max_long,               \
    double: max_double              \
)((a), (b))
