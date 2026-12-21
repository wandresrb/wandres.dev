const global = senal(0);              // duenno: la raiz

efecto(() => {                        // duenno: la raiz
  const local = memo(() => global() * 2);   // duenno: este efecto, fuente: global
  usar(local());
});
