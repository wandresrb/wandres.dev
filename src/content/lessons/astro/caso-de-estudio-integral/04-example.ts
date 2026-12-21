// src/middleware.ts
import { sequence } from 'astro:middleware';
import { logging, seguridad, auth, i18n } from './middleware/index';

// El orden es la arquitectura: registrar, blindar, autenticar, traducir
export const onRequest = sequence(logging, seguridad, auth, i18n);
