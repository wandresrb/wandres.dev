const [x, setX] = createSignal(1);
batch(() => {
  setX(2);
  console.log(x());   // imprime 2: la escritura ya está aplicada
  setX(3);
  console.log(x());   // imprime 3
}); // los efectos que dependen de x corren una vez, y ven 3
