// Tres consumidores, un solo cálculo:
<p>{area()}</p>
<p>{area().toFixed(2)}</p>
createEffect(() => log(area()));
// "calculando area" se imprime UNA vez, no tres.
