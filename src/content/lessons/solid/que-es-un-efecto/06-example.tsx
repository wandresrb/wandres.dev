const [x, setX] = createSignal(0);
const [y, setY] = createSignal(0);

createEffect(() => console.log("suma", x() + y()));

function mover() {
  setX(10);
  setY(20);
  // el efecto corre UNA vez con x=10, y=20; jamas ve el estado intermedio
}
