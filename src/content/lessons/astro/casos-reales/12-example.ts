// src/middleware.ts
import { sequence } from 'astro:middleware';
import { logging } from './middleware/logging';
import { seguridad } from './middleware/seguridad';
import { auth } from './middleware/auth';
import { i18n } from './middleware/i18n';
import { experimento } from './middleware/experimento';

export const onRequest = sequence(logging, seguridad, auth, i18n, experimento);
