import { createRoot, createSignal, createMemo } from "solid-js";

test("el memo deriva y se recalcula", () => {
  createRoot((dispose) => {
    const [precio, setPrecio] = createSignal(100);
    const conIva = createMemo(() => precio() * 1.21);

    expect(conIva()).toBeCloseTo(121);
    setPrecio(200);
    expect(conIva()).toBeCloseTo(242);

    dispose(); // el ambito muere con el test; nada se filtra al siguiente
  });
});
