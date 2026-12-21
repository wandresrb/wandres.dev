# Antes de auditar: cuanto tarda un trabajo fijo en esta maquina.
node -e '
const t = Date.now();
let s = 0;
for (let i = 0; i < 3e7; i++) s += Math.sqrt(i);
console.log("indice_de_maquina_ms", Date.now() - t);
'
