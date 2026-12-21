// Caro: reconstruye la geometria en cada movimiento del deslizador
<mesh>
  <sphereGeometry args={[radio, 32, 16]} />
</mesh>

// Barato: una geometria fija y una escala que es una propiedad
<mesh scale={radio}>
  <sphereGeometry args={[1, 32, 16]} />
</mesh>
