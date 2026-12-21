const actual = getComputedStyle(el).backgroundColor;
const [r, g, b] = gsap.utils.splitColor(actual);
gsap.to(el, { backgroundColor: `rgb(${255 - r}, ${255 - g}, ${255 - b})`, duration: 0.4 });
