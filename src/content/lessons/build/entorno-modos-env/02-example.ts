console.log(import.meta.env.MODE)      // "development" | "production" | tu modo
console.log(import.meta.env.PROD)      // boolean
console.log(import.meta.env.BASE_URL)  // "/" por defecto
console.log(import.meta.env.VITE_API)  // tu variable, si empieza por VITE_
console.log(import.meta.env.DB_SECRET) // undefined en el cliente: sin prefijo
