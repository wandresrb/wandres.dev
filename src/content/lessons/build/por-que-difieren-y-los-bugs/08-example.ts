// Correcto en el cliente: solo variables con prefijo VITE_ llegan al bundle
const api = import.meta.env.VITE_API_URL;   // inyectada en build
const modo = import.meta.env.MODE;          // "development" o "production"

// Peligroso: process no existe en el navegador
const roto = process.env.SECRETO;           // ReferenceError en produccion
