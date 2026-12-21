// La nota es la media geometrica de los factores, no la aritmetica:
// la raiz enesima del producto castiga los picos sin dejar que dominen.
const factores = [1.05, 1.1, 1.08, 1.2, 1.03]; // uno por operacion
const nota = Math.pow(factores.reduce((a, b) => a * b, 1), 1 / factores.length);
