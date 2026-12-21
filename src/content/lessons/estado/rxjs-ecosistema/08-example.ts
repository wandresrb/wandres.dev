// ANTIPATRON: subscribe anidado, sin cancelacion ni composicion
usuario$.subscribe((u) => {
  permisos$(u.id).subscribe((p) => aplicar(p));  // fuga y carrera
});

// CORRECTO: aplanar con el operador de concurrencia adecuado
usuario$.pipe(switchMap((u) => permisos$(u.id))).subscribe(aplicar);
