enum Estado {
    INACTIVO,        // 0
    CARGANDO,        // 1
    LISTO,           // 2
    ERROR = 10,      // puedes fijar valores
    ABORTADO         // 11 (sigue desde el anterior)
};

enum Estado s = LISTO;
