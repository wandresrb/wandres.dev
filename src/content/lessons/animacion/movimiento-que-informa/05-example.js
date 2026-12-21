panel.inert = true;
const anim = panel.animate(entrada, { duration: 260, easing: "cubic-bezier(0, 0, 0.2, 1)" });
anim.finished.then(() => {
  panel.inert = false;
  panel.querySelector("[autofocus], button, [href], input")?.focus();
});
