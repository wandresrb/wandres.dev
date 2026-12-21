static inline int    max_i(int a, int b)       { return a > b ? a : b; }
static inline double max_d(double a, double b) { return a > b ? a : b; }
static inline long   max_l(long a, long b)     { return a > b ? a : b; }

#define maximo(a, b) _Generic((a),      \
        int:    max_i,                  \
        long:   max_l,                  \
        double: max_d)((a), (b))
