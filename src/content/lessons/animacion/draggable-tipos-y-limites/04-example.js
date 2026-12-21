Draggable.create(".dial", {
  type: "rotation",
  bounds: { minRotation: 0, maxRotation: 270 },
  onDrag: function () {
    document.querySelector(".valor").textContent = Math.round(this.rotation);
  },
});
