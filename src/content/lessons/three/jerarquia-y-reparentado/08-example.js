// Mal: elimina solo la mitad.
grupo.children.forEach((hijo) => grupo.remove(hijo));

// Bien: de atras hacia delante.
for (let i = grupo.children.length - 1; i >= 0; i--) {
  grupo.remove(grupo.children[i]);
}

// Bien: sobre una copia.
for (const hijo of [...grupo.children]) grupo.remove(hijo);

// Mejor si es un vaciado completo.
grupo.clear();
