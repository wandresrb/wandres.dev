ScrollTrigger.create({
  trigger: ".video-seccion",
  start: "top 70%",
  end: "bottom 30%",
  onToggle: (self) => (self.isActive ? video.play() : video.pause()),
});
