// on y untrack no cambian: siguen siendo la forma de controlar el rastreo
createEffect(on(fuente, (v) => registrar(v), { defer: true }));
const instantanea = untrack(() => contador()); // lee sin suscribir, igual en 2.0
