// servidor propio con Express
import express from 'express';
import { handler as ssrHandler } from './dist/server/entry.mjs';

const app = express();
app.use(express.static('dist/client/')); // sirve tu los estaticos
app.use(ssrHandler);                     // y delega el resto en Astro
app.listen(8080);
