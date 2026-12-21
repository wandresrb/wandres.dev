createEffect(on(consulta, (q) => buscar(q), { defer: true }));
// no busca al montar; espera al primer cambio real de `consulta`
