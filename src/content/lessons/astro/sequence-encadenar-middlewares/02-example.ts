// src/middleware.ts
import { sequence } from 'astro:middleware';
import { logging } from './middleware/logging';
import { auth } from './middleware/auth';
import { i18n } from './middleware/i18n';

export const onRequest = sequence(logging, auth, i18n);
