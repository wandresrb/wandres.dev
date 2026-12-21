const cuerpo = doc.getXmlFragment("cuerpo");

const parrafo = new Y.XmlElement("paragraph");
parrafo.setAttribute("align", "center");
parrafo.insert(0, [new Y.XmlText("texto del parrafo")]);

cuerpo.insert(0, [parrafo]);
cuerpo.firstChild;
cuerpo.toString();               // serializacion de todos los descendientes
cuerpo.createTreeWalker((t) => true); // recorrido iterable de los hijos
