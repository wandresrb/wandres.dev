// Descargar a disco sin pasar por memoria, con contrapresión incluida.
const respuesta = await fetch('/modelo.bin');
const destino = await raiz.getFileHandle('modelo.bin', { create: true });
await respuesta.body.pipeTo(await destino.createWritable());
