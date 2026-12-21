// ANTIPATRON: esto no elige a nadie, solo lo parece
const miId = crypto.randomUUID();
let soyLider = true;

canal.onmessage = (e) => {
  if (e.data.tipo !== 'candidatura') return;
  if (e.data.id < miId) soyLider = false;      // gana el identificador menor
};

canal.postMessage({ tipo: 'candidatura', id: miId });
setTimeout(() => { if (soyLider) abrirLaBase(); }, 200);
