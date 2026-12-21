// Correcto: se describe la edicion, y fusiona con ediciones concurrentes.
const bien = A.change(doc, (d) => {
  A.splice(d, ["cuerpo"], 12, 3, "nuevo");
});

// Incorrecto: equivale a borrar todo el texto e insertar otro distinto.
// Fusiona mal y ademas infla la historia sin necesidad.
const mal = A.change(doc, (d) => {
  d.cuerpo = "texto entero reescrito";
});

// Cuando ya tienes el texto final y no las posiciones,
// esta funcion calcula la diferencia minima por ti.
const tambienBien = A.change(doc, (d) => {
  A.updateText(d, ["cuerpo"], textoFinalDelEditor);
});
