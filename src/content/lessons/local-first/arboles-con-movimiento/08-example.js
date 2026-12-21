// El orden entre hermanos es una operacion de primera clase
const arbol = doc.getTree("arbol");
const raiz = arbol.createNode();
const a = raiz.createNode();
const b = raiz.createNode(0);   // posicion explicita entre hermanos
a.moveBefore(b);                // reordenar sin cambiar de padre
a.move(b, 0);                   // cambiar de padre y de posicion
a.data.set("titulo", "Nodo A"); // cada nodo lleva su mapa de datos
