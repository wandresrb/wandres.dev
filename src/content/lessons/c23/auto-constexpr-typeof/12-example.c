#define raiz(x) _Generic((x),        \
        float:       sqrtf,          \
        long double: sqrtl,          \
        default:     sqrt)(x)
