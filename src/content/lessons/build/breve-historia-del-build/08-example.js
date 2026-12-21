// Gulp: codigo sobre configuracion, transformaciones encadenadas con pipe
gulp.task("scripts", () =>
  gulp.src("src/*.js").pipe(minificar()).pipe(gulp.dest("dist"))
);
