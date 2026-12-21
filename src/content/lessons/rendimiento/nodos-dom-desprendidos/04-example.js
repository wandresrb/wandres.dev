// CORRECTO: el elemento es la CLAVE. Si el elemento muere,
// la entrada desaparece y los datos con ella.
const metadatos = new WeakMap();
metadatos.set(elemento, { seleccionado: true, orden: 3 });

// FUGA: el elemento es el VALOR. Una WeakMap no debilita los
// valores, asi que esto retiene el elemento igual que un Map.
const porId = new WeakMap();
porId.set(objetoClave, elemento); // <- retiene el elemento
