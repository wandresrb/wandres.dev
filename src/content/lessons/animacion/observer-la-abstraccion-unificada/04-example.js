Observer.create({
  target: ".lienzo",
  type: "touch,pointer",
  onDrag: (self) => {
    gsap.set(".pieza", { x: `+=${self.deltaX}`, y: `+=${self.deltaY}` });
  },
  onDragEnd: (self) => {
    console.log("velocidad final:", self.velocityX, self.velocityY);
  },
});
