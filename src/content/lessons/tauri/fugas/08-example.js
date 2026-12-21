let cancelado = false;
let unlisten;
listen(nombre, manejador).then((f) => (cancelado ? f() : (unlisten = f)));
return () => { cancelado = true; unlisten?.(); };
