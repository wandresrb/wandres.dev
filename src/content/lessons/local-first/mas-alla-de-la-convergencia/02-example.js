// resultado: lista ordenada de identificadores vivos en el documento final.
// aportacion: identificadores que una replica inserto consecutivamente.
function esContigua(resultado, aportacion) {
  const pos = aportacion.map((id) => resultado.indexOf(id));
  if (pos.some((p) => p < 0)) return false;
  return pos.every((p, i) => i === 0 || p === pos[i - 1] + 1);
}

const bien = ['a1', 'a2', 'a3', 'b1', 'b2'];
const mal  = ['a1', 'b1', 'a2', 'b2', 'a3'];
console.log(esContigua(bien, ['a1', 'a2', 'a3']));  // true
console.log(esContigua(mal,  ['a1', 'a2', 'a3']));  // false
