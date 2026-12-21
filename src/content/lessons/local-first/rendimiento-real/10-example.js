// Dentro del worker: separa el motor de la travesia
const t0 = performance.now();
const filas = db.selectObjects("select * from eventos where dia = ?", [dia]);
const t1 = performance.now();
postMessage({ filas, motor: t1 - t0, enviado: performance.now() });

// En la hebra principal: el tercer tramo se mide al recibir
worker.onmessage = (e) => {
  const travesia = performance.now() - e.data.enviado;
  console.log("motor", e.data.motor, "travesia", travesia, "filas", e.data.filas.length);
};
