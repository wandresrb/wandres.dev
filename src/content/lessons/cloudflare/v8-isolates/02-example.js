// Un Worker es un modulo. Su ambito global vive dentro de un isolate.
let contador = 0; // vive en el heap del isolate, no lo ve ningun otro Worker

export default {
  async fetch(request, env, ctx) {
    contador++; // persiste entre peticiones del MISMO isolate
    return new Response(`peticiones en este isolate: ${contador}`);
  },
};
