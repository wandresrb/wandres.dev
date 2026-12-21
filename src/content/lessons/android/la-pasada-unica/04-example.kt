// La misma pareja de modificadores en dos ordenes distintos
// no describe dos estilos: describe dos arboles distintos.

Modifier
    .padding(16.dp)   // recorta 32.dp del techo que baja
    .size(100.dp)     // el hijo se mide con 100.dp fijos dentro de ese hueco

Modifier
    .size(100.dp)     // el nodo mide 100.dp
    .padding(16.dp)   // y su contenido recibe 68.dp de techo
