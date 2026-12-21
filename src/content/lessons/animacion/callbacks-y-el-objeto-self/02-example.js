ScrollTrigger.create({
  trigger: ".video-seccion",
  start: "top 70%",
  end: "bottom 30%",
  onEnter: () => video.play(),
  onLeave: () => video.pause(),
  onEnterBack: () => video.play(),
  onLeaveBack: () => video.pause(),
});
