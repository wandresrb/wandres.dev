const temperatura = new Subject(20);

const consola: Observer<number> = { update: (t) => console.log("temp", t) };
const alarma: Observer<number> = { update: (t) => { if (t > 30) avisar(); } };

temperatura.subscribe(consola); // imprime 20 al entrar
temperatura.subscribe(alarma);
temperatura.set(35);            // ambos reaccionan; la alarma salta
temperatura.unsubscribe(alarma);
