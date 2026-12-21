import { throttleTime, map } from 'rxjs';

const scrollY$ = fromEvent(window, 'scroll').pipe(
  throttleTime(100),                 // como mucho una lectura cada 100 ms
  map(() => window.scrollY),
);
