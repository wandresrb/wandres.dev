// Mal: ruta clavada, se rompe si despliegas bajo /app/
const url = "/logo.png";

// Bien: respeta la base declarada en vite.config
const url = import.meta.env.BASE_URL + "logo.png";
