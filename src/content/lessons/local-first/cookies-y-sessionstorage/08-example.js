// El mismo API que localStorage, otro ambito de vida
sessionStorage.setItem("pasoDelAsistente", "3");

// Un flujo que el usuario puede tener abierto dos veces sin interferencia
sessionStorage.setItem("idBorradorEnCurso", crypto.randomUUID());
