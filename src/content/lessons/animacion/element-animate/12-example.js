caja.getAnimations().forEach((a) => a.cancel());
caja.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(200px)' }], 1000);
