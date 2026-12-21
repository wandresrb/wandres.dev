const lista = doc.getArray("tareas");

lista.insert(0, [{ id: "a", hecho: false }]); // ojo: el contenido es un array
lista.push([1, 2, 3]);
lista.unshift(["primero"]);
lista.delete(1, 2);

lista.get(0);
lista.slice(0, 5);
lista.length;
lista.toArray();  // copia superficial
lista.toJSON();   // convierte tambien los tipos hijos
lista.map((v, i) => v);
