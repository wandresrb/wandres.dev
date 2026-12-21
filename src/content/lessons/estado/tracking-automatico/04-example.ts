const [modo, ponerModo] = signal<"suma" | "resta">("suma");
const [a, ponerA] = signal(10);
const [b, ponerB] = signal(3);

efecto(() => {
  if (modo() === "suma") {
    console.log("resultado", a() + a());   // esta vez depende de modo y de a
  } else {
    console.log("resultado", b());         // esta vez dependeria de modo y de b
  }
});
