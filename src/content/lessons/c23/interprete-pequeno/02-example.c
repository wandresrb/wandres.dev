#include <stdint.h>
#include <ctype.h>
#include <stdlib.h>

typedef enum : unsigned char {
    T_FIN, T_NUM, T_IDENT,
    T_MAS, T_MENOS, T_POR, T_ENTRE,
    T_IZQ, T_DER, T_ASIG, T_PUNTOCOMA, T_ERROR
} Tipo;

typedef struct {
    Tipo        tipo;
    uint32_t    largo;        // longitud de la porcion del fuente
    uint32_t    linea;        // para mensajes de error utiles
    const char *inicio;       // apunta AL FUENTE: no se copia nada
    double      valor;        // valido solo si tipo es T_NUM
} Token;

typedef struct { const char *p; uint32_t linea; } Lexer;

static Token hacer(Lexer *lx, Tipo t, const char *ini) {
    return (Token){ t, (uint32_t)(lx->p - ini), lx->linea, ini, 0.0 };
}

static Token siguiente(Lexer *lx) {
    while (*lx->p == ' ' || *lx->p == '\t' || *lx->p == '\n' || *lx->p == '\r') {
        if (*lx->p == '\n') lx->linea++;
        lx->p++;
    }
    const char *ini = lx->p;
    if (*lx->p == '\0') return hacer(lx, T_FIN, ini);

    if (isdigit((unsigned char)*lx->p)) {
        char *fin;
        double v = strtod(lx->p, &fin);       // el estandar ya sabe leer numeros
        lx->p = fin;
        Token t = hacer(lx, T_NUM, ini);
        t.valor = v;
        return t;
    }
    if (isalpha((unsigned char)*lx->p) || *lx->p == '_') {
        while (isalnum((unsigned char)*lx->p) || *lx->p == '_') lx->p++;
        return hacer(lx, T_IDENT, ini);
    }
    static const char simbolos[] = "+-*/()=;";
    static const Tipo tipos[]    = { T_MAS, T_MENOS, T_POR, T_ENTRE,
                                     T_IZQ, T_DER, T_ASIG, T_PUNTOCOMA };
    const char *q = strchr(simbolos, *lx->p++);
    return hacer(lx, q != nullptr ? tipos[q - simbolos] : T_ERROR, ini);
}
