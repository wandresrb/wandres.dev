#define abs_gen(x) _Generic((x), \
    int:    abs,   \
    long:   labs,  \
    double: fabs   \
)(x)

abs_gen(-5);      // llama a abs
abs_gen(-5.0);    // llama a fabs
