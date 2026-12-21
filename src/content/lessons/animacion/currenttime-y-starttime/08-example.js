const anim = el.animate(kf, { duration: 3000, easing: 'linear', fill: 'both' });
anim.pause();

const slider = document.querySelector('input[type=range]');
const total = anim.effect.getComputedTiming().endTime;

slider.min = 0;
slider.max = total;
slider.addEventListener('input', () => { anim.currentTime = Number(slider.value); });
