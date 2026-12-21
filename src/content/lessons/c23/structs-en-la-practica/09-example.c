typedef struct { char *nombre; size_t edad; } Persona;

Persona persona_clonar(const Persona *p) {   // copia profunda explicita
    char *n = p->nombre ? strdup(p->nombre) : nullptr;
    return (Persona){.nombre = n, .edad = p->edad};
}

void persona_liberar(Persona *p) {
    free(p->nombre);
    *p = (Persona){0};                        // deja el objeto en estado inerte
}
