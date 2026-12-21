const buf = new ArrayBuffer(1024);
const cabecera = new Uint8Array(buf, 0, 16);
const cuerpo = new Float32Array(buf, 16);

worker.postMessage(cuerpo, [cuerpo.buffer]);   // se transfiere el buffer entero

cabecera.length;   // 0: victima colateral, aunque no la enviaste
