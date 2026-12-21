let h: Historia<Estado> = { pasado: [], presente: inicial, futuro: [] };
h = aplicar(h, siguiente);   // avanza al nuevo estado
h = deshacer(h);             // retrocede: presente vuelve a `inicial`
h = rehacer(h);              // vuelve a `siguiente`
