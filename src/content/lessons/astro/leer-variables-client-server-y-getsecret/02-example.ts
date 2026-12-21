// Cliente: solo ve las variables context client
import { PUBLIC_API_URL } from 'astro:env/client';

// Servidor: ve las variables server, publicas y secretas
import { PORT, API_SECRET } from 'astro:env/server';
