// dos huecos vivos entre texto fijo, cada insert con su referencia
const _el$2 = _el$.firstChild.nextSibling;   // nodo marcador tras "Hola "
_$insert(_el$, nombre, _el$2);   // inserta ANTES de _el$2, no al final
_$insert(_el$, n, null);         // este si va al final
