const anim = el.animate(kf, 1000);
anim.finished.then(() => console.log('listo'));
anim.cancel();
// Uncaught (in promise) DOMException: The user aborted a request.
