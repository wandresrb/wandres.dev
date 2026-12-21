import { actions, getActionPath } from 'astro:actions';

navigator.sendBeacon(
  getActionPath(actions.registrarSalida),
  new Blob([JSON.stringify({ id })], { type: 'application/json' }),
);
