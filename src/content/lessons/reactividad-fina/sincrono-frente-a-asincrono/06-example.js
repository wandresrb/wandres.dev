// El patron que todo motor asincrono acaba necesitando
formulario.set(nuevo);
await siguienteVaciado();       // nextTick, tick, o el equivalente
campo.focus();                   // ahora el elemento existe
