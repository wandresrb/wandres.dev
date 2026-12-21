// Antes: cadena sin garantias, conversion y comprobacion a mano
const puerto = Number(import.meta.env.PORT ?? 8787);

// Ahora: numero validado por el esquema, sin conversion ni valor magico disperso
import { PORT } from 'astro:env/server';
