const [h, s, l] = gsap.utils.splitColor('#89b4fa', true);
const masClaro = `hsl(${h} ${s}% ${Math.min(100, l + 15)}%)`;
