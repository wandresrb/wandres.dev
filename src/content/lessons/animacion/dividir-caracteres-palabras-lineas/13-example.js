// Partir #MeEncantaGSAP en palabras usando un juntador de ancho cero
SplitText.create(".hashtag", {
  type: "words",
  wordDelimiter: String.fromCharCode(8205),
});
