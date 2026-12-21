// Receptor: aplicar solo si la secuencia es contigua
let ultimaVersion = 0;

function recibirAviso(aviso) {
  if (aviso.version <= ultimaVersion) return;              // duplicado o tardio
  if (aviso.version !== ultimaVersion + 1) {               // hueco detectado
    return resincronizarCompleto();                        // la unica salida honesta
  }
  aplicarDelta(aviso.delta);
  ultimaVersion = aviso.version;
}
