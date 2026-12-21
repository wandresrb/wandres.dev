const precio = fuente(100);
const cantidad = fuente(3);
const subtotal = derivada([precio, cantidad], (p, c) => p * c);
const total = derivada([subtotal], (s) => s * 1.21);

leer(total);            // 363
escribir(cantidad, 5);
leer(total);            // 605, recalculado bajo demanda
