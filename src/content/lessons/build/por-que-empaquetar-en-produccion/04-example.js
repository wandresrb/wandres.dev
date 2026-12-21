// Lo que escribes y lo que te llega no es lo que el navegador entiende
import React from "react";        // bare specifier: el navegador no sabe resolverlo
const x = require("left-pad");    // CommonJS: el navegador no tiene require
import "./estilos.css";           // un import que el navegador no haria de un css
