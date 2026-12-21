const conf = context.getConfiguration();
if (conf === null) {
  console.log('el contexto no esta configurado todavia');
} else {
  console.log('formato actual:', conf.format);
  console.log('soporta toneMapping:', 'toneMapping' in conf);
}
