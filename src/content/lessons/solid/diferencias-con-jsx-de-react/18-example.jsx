function Campo(props) {
  return <input ref={props.ref} />;   // reenvia la referencia del padre
}

// el padre captura el input como si fuera suyo
let entrada;
<Campo ref={entrada} />;
