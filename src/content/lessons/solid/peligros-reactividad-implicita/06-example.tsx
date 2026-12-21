// Un bug clasico del mutable: aliasing accidental
const config = createMutable({ tema: { color: "azul" } });
const tema = config.tema;        // alias de la rama anidada
tema.color = "rojo";             // muta el estado global sin mencionar 'config'
// meses despues, alguien lee 'tema' creyendo que es una copia local... no lo es
