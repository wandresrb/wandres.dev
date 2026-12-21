// La longitud no se elige mirando un nombre: se elige contando donde aparece
const bloques = 10_000_000;
const bytesNombre = 32;
const enIndice = bloques * bytesNombre;            // 320 MB solo de claves
const enPadres = bloques * 64;                     // dos nombres por nodo padre
// Truncar a 16 bytes ahorra la mitad y deja 64 bits de resistencia a colisiones
