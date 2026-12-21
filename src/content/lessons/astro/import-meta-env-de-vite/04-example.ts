import.meta.env.MODE;      // 'development' con astro dev, 'production' con astro build
import.meta.env.DEV;       // true en desarrollo, false en el build de produccion
import.meta.env.PROD;      // false en desarrollo, true en el build de produccion
import.meta.env.BASE_URL;  // la base configurada del sitio (opcion base)
import.meta.env.SSR;       // true cuando el codigo corre del lado del servidor
