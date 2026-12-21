// Sobra el memo: la suma es barata y se lee una vez -> una funcion basta
const total = () => a() + b();

// Justifica el memo: calculo caro Y compartido por varios consumidores
const ordenadas = createMemo(() => items().slice().sort(comparadorCostoso));
