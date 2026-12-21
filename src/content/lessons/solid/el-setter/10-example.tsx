const [user, setUser] = createSignal({ nombre: "Ada" });

const u = user();
u.nombre = "Alan";
setUser(u);        // misma referencia -> NO notifica: nadie se entera

setUser({ ...u }); // referencia nueva -> SI notifica
