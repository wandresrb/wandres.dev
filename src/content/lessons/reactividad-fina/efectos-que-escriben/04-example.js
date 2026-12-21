// Converge: la igualdad corta en la segunda vuelta
efecto(() => { normalizado.set(bruto().trim()); });

// NO converge: cada vuelta produce un valor distinto
efecto(() => { contador.set(contador() + 1); });

// Trampa clasica: dos efectos que se sincronizan y no son idempotentes
efecto(() => { celsius.set(aCelsius(fahrenheit())); });
efecto(() => { fahrenheit.set(aFahrenheit(celsius())); });
// si la conversion de ida y vuelta redondea, oscila para siempre
