// dentro de lector.js
let par = null;

self.onmessage = ({ data }) => {
  if (data.tipo !== 'canal') return;
  par = data.puerto;
  par.onmessage = ({ data }) => procesar(data);  // asignar onmessage arranca el puerto
  par.postMessage({ hola: true });
};
