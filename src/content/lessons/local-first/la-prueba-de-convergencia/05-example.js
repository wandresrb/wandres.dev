const huellaAna = ana.lista.map((n) => `${clave(n.id)}:${n.borrado ? 0 : 1}`).join("|");
const huellaBeto = beto.lista.map((n) => `${clave(n.id)}:${n.borrado ? 0 : 1}`).join("|");
console.log("huellas identicas:", huellaAna === huellaBeto);
