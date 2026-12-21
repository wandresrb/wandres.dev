/* variante con verificacion de tipos, al estilo del kernel */
#define container_of(ptr, tipo, miembro) ({            \
    const typeof(((tipo *)0)->miembro) *__m = (ptr);   \
    (tipo *)((char *)__m - offsetof(tipo, miembro));   \
})
