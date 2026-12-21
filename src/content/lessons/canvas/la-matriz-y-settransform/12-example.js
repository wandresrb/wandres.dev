const m = new DOMMatrix();          // identidad
m.translateSelf(100, 50);           // muta el objeto
m.rotateSelf(30);                   // en GRADOS, ojo
m.scaleSelf(2, 2);

const n = new DOMMatrix()           // version inmutable: devuelve nuevos objetos
  .translate(100, 50)
  .rotate(30)
  .scale(2);

const compuesta = n.multiply(otra);
const inversa = n.inverse();
const punto = n.transformPoint(new DOMPoint(10, 20));
