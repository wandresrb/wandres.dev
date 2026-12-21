#define COLORES \
    X(ROJO,  "rojo")  \
    X(VERDE, "verde") \
    X(AZUL,  "azul")

enum Color {            // genera el enum
    #define X(id, str) id,
    COLORES
    #undef X
};

const char *nombre(enum Color c) {   // genera la tabla de nombres
    switch (c) {
        #define X(id, str) case id: return str;
        COLORES
        #undef X
    }
    return "?";
}
