// La version manual: NO hagas esto salvo que necesites tweens distintos.
gsap.utils.toArray('.caja').forEach((el, i) => {
  gsap.to(el, { y: 100, duration: 0.5, delay: i * 0.1 });
});
