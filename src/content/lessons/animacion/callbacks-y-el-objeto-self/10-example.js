let anchoCarril = 0;

ScrollTrigger.create({
  trigger: ".carril",
  start: "top top",
  end: () => "+=" + anchoCarril,
  onRefresh: () => {
    anchoCarril = document.querySelector(".carril").scrollWidth - window.innerWidth;
  },
});
