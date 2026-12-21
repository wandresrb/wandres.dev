// La pestana seguidora crea el canal y cede un extremo
const { port1, port2 } = new MessageChannel();
port1.onmessage = (e) => resolverRespuesta(e.data);
port1.start();

navigator.serviceWorker.controller.postMessage(
  { tipo: 'conéctame-con-el-lider' },
  [port2],                         // el puerto viaja, no se copia
);
