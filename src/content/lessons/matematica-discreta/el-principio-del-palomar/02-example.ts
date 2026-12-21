const codigos = usuarios.map((u) => u.codigo)      // 20 000 códigos
const hayRepetido = new Set(codigos).size < codigos.length   // true, seguro
