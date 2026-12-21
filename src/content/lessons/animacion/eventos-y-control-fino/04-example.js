const anim = el.animate(
  { transform: ['none', 'translateX(240px) rotate(15deg)'] },
  { duration: 600, fill: 'forwards' }
);

await anim.finished;
anim.commitStyles();   // el.style.transform pasa a valer el resultado final
anim.cancel();         // la animacion desaparece de la cascada
