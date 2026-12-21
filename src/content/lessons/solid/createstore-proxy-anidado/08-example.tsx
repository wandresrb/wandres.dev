// Valor directo en la hoja
setEstado("usuario", "nombre", "Grace");

// Actualizador funcional: recibe el valor previo de esa hoja
setEstado("usuario", "edad", (n) => n + 1);

// Objeto en una rama: merge SUPERFICIAL de esas claves
setEstado("usuario", { nombre: "Grace", edad: 37 });

// Objeto en la raíz: merge superficial de las claves de primer nivel
setEstado({ preferencias: { tema: "claro" } });
