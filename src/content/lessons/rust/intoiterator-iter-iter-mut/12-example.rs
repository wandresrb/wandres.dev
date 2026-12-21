// Cada linea ilustra una forma distinta, por separado:
for s in &v { }        // s: &String      presta, v sobrevive
for s in &mut v { }    // s: &mut String  muta en el sitio, v debe ser mut
for s in v { }         // s: String       mueve, v se consume aqui
