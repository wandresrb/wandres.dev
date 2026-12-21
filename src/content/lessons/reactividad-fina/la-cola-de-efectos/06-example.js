const a = senal(0), b = senal(0);
efecto(() => { if (a() < 3) b.set(a()); });    // efecto que escribe
efecto(() => registrar('b vale ' + b()));

a.set(1);
// vaciado: corre el primero, escribe b, encola el segundo, corre el segundo
