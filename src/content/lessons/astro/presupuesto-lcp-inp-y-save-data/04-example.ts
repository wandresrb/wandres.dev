// Financiar primero lo critico; condicionar lo accesorio a que haya margen
import { prefetch } from 'astro:prefetch';

const conexion = navigator.connection;
const redHolgada = !conexion?.saveData && conexion?.effectiveType === '4g';

prefetch('/checkout');                     // critico: siempre
if (redHolgada) prefetch('/recomendados'); // accesorio: solo si sobra red
