// El comportamiento de borde se declara por clave, no se adivina
doc.configTextStyle({
  bold: { expand: "after" },
  link: { expand: "none" },
  comment: { expand: "none", overlap: true },
});

const texto = doc.getText("texto");
texto.insert(0, "The fox jumped.");
texto.mark({ start: 0, end: 7 }, "comment:alice", "Hola");
texto.mark({ start: 4, end: 14 }, "comment:bob", "Salta");
