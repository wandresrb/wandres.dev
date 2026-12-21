const total = () => items().reduce((a, i) => a + i.valor, 0); // funcion

const conIva = createMemo(() => total() * 1.21); // evalua total() una vez
const conDto = createMemo(() => total() * 0.9);  // evalua total() OTRA vez
// total() recorre items dos veces por cada cambio: una por memo
