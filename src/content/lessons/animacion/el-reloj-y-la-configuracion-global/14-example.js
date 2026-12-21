gsap.config({
  autoSleep: 60,          // cada cuantos frames comprueba si puede dormirse
  force3D: false,         // no forzar componente 3D en las transformaciones
  nullTargetWarn: false,  // no avisar cuando el selector no encuentra nada
  units: { left: '%', rotation: 'rad' },  // unidades por defecto por propiedad
});
