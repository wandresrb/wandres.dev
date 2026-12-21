async function importarConReintento(cargar, intentos = 2) {
let ultimo;
for (let i = 0; i < intentos; i++) {
    try {
      return await cargar();
    } catch (e) {
      ultimo = e;
      await new Promise((r) => setTimeout(r, 250 * (i + 1)));
    }
}
throw ultimo;
}
