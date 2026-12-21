const [nombre, ponerNombre] = signal("Ada");
const [apellido, ponerApellido] = signal("Lovelace");
const completo = computado(() => `${nombre()} ${apellido()}`);
const saludo = computado(() => `Hola, ${completo.leer()}`);  // un computed de otro computed
