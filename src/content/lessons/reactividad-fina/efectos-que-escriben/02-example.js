const paso = senal(0);
const validado = senal(false);

efecto(() => { if (paso() === 2) validado.set(comprobar()); });
efecto(() => { boton.disabled = !validado(); });

paso.set(2);
