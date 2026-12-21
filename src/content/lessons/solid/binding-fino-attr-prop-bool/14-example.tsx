// atributo value = valor por defecto: se ve en el HTML y vuelve en un reset.
<input attr:value="borrador inicial" />

// propiedad value = valor vivo y controlado: lo que el usuario ve ahora.
<input prop:value={texto()} onInput={(e) => setTexto(e.currentTarget.value)} />
