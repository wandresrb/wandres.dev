// Trabajo diferido que respeta el presupuesto de 50 ms por trozo.
function procesarEnTrozos(items, trabajo) {
  let i = 0;

  function siguienteTrozo(deadline) {
    // timeRemaining() decrece conforme consumes el hueco ocioso.
    while (i < items.length && deadline.timeRemaining() > 1) {
      trabajo(items[i]);
      i++;
    }
    if (i < items.length) {
      requestIdleCallback(siguienteTrozo);
    }
  }

  requestIdleCallback(siguienteTrozo);
}
