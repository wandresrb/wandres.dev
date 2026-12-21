val destacado = Modifier
    .padding(16.dp)
    .background(Color.Yellow)
    .clip(RoundedCornerShape(8.dp))

// equivale a componer eslabones con la operacion then
val equivalente = Modifier
    .then(PaddingElement(16.dp))
    .then(BackgroundElement(Color.Yellow))
