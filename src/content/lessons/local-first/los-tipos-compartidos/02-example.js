const texto = doc.getText("cuerpo");

texto.insert(0, "hola mundo");
texto.insert(0, "negrita", { bold: true }); // atributos de formato
texto.format(0, 7, { italic: true });
texto.delete(0, 5);

texto.length;      // numero de caracteres visibles
texto.toString();  // cadena sin formato
texto.toDelta();   // representacion en formato delta de Quill
texto.applyDelta(delta);
