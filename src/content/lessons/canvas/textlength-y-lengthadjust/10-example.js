const t = document.querySelector('text');

t.getComputedTextLength();       // anchura real del texto renderizado
t.getNumberOfChars();            // numero de caracteres
t.getSubStringLength(0, 5);      // anchura de los cinco primeros
t.getStartPositionOfChar(3);     // punto donde empieza el cuarto caracter
t.getExtentOfChar(3);            // caja del cuarto caracter
