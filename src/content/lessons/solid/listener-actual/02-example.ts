let Owner: Owner | null = null;         // el ambito para cleanup y contexto
let Listener: Computation<any> | null = null;  // la computacion que corre AHORA
