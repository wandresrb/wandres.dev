import { transform } from "@babel/core";
const salida = transform(codigoFuente, { presets: ["solid"] }).code;
console.log(salida); // el mismo JS que veria el navegador
