// La esencia del bucle, sin robo de trabajo ni multihilo:
// 1. saca una tarea del conjunto de listas
// 2. la avanza con poll(cx), donde cx lleva su Waker
// 3. si devuelve Ready, la retira; entrega el Output
// 4. si devuelve Pending, la aparca: no la reencola
// 5. cuando el Waker de esa tarea se invoca, vuelve al conjunto de listas
