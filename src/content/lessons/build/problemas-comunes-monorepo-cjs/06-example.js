// Falla: el analisis estatico no vio este named export
import { algunaFuncion } from "paquete-cjs-raro";

// Funciona: importa el default y desestructura del objeto completo
import pkg from "paquete-cjs-raro";
const { algunaFuncion } = pkg;
