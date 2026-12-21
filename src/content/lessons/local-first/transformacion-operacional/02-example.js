// La operacion viaja intacta y por eso miente al llegar
const doc = "abc";
const opA = { tipo: "insertar", pos: 1, texto: "X" };
const opB = { tipo: "borrar",   pos: 1, largo: 1 };

aplicar(aplicar(doc, opA), opB); // "abc": el borrado se come la X recien puesta
aplicar(aplicar(doc, opB), opA); // "aXc": aqui el borrado hizo lo que queria su autor
