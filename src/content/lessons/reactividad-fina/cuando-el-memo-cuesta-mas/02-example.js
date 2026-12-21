// Sin memo: una arista, una lectura directa
const consumidor = efecto(() => usar(precio() * 1.21));

// Con memo: dos aristas, dos nodos, una comparacion y dos lecturas
const conIva = memo(() => precio() * 1.21);
const consumidor = efecto(() => usar(conIva()));
