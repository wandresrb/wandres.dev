// Servidor: dentro del Worker
const metodos = {
  listarNotas: (args) => db.consultar('SELECT * FROM notas WHERE libro = ?', [args.libro]),
  crearNota: (args) => db.ejecutar('INSERT INTO notas VALUES (?, ?)', [args.id, args.texto]),
};

self.addEventListener('message', ({ data }) => {
  if (data.tipo !== 'peticion') return;
  try {
    const valor = metodos[data.metodo](data.args);   // sincrono, sin ceder el control
    self.postMessage({ tipo: 'respuesta', id: data.id, valor });
  } catch (e) {
    self.postMessage({ tipo: 'respuesta', id: data.id, error: serializar(e) });
  }
});
