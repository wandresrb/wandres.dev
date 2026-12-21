// Un chunk por cada archivo de idioma, elegido en runtime por su clave
const locales = import.meta.glob("./locales/*.ts");
const cargar = locales[`./locales/${lang}.ts`];
const dict = await cargar();
