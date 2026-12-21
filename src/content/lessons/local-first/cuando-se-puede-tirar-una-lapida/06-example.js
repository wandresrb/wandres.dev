// El caso que hay que escribir a proposito porque nunca sale solo
const red = crearRed(["A", "B", "C"]);
const oculta = crearReplica("D", { desdeSnapshot: red.estadoInicial });

red.sincronizar();                 // A, B y C creen conocer a todos
oculta.editar("cambio no visto");  // D trabaja sin que nadie lo sepa
red.podar(frontera(red.vectores)); // poda con censo incompleto

red.integrar(oculta.pendientes()); // aqui aparece el fallo real
