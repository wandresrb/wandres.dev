// El empaquetador genera un fragmento por cada fichero que encaje con el patron
const idioma = detectarIdioma();
const mensajes = await import(`./i18n/${idioma}.js`);
