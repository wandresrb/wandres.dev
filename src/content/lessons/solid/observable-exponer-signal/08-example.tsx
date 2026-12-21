const sub = observable(cuenta).subscribe({
  next: (v) => pintar(v),
  error: (e) => console.error(e),     // rara vez se dispara solo
  complete: () => console.log("fin"), // nunca por su cuenta
});
