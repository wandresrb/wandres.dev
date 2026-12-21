// Texto plano: cada lectura materializa el objeto entero
const usuarios = JSON.parse(localStorage.getItem("usuarios")); // todo en memoria
const uno = usuarios.find((u) => u.id === 42);

// Estructurado: acceso por clave, sin tocar el resto del almacen
const tx = db.transaction("usuarios", "readonly");
const uno2 = await tx.objectStore("usuarios").get(42); // solo esa entrada

// Estructurado con indice: el coste depende del resultado, no del total
const activos = await tx.objectStore("usuarios").index("estado").getAll("activo");
