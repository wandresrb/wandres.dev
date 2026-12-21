function Campo(props: { ref?: (el: HTMLInputElement) => void }) {
  let interno!: HTMLInputElement;
  return (
    <input
      ref={(el) => {
        interno = el;                 // tu referencia local
        (props.ref as ((e: HTMLInputElement) => void) | undefined)?.(el); // reenvio
      }}
    />
  );
}
