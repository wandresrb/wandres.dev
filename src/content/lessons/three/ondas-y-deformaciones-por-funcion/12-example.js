// A) Inflar la esfera envolvente. La opcion por defecto.
geometry.computeBoundingSphere();
geometry.boundingSphere.radius += amplitudMaxima;

// B) Renunciar al culling. Correcto si el objeto siempre esta en pantalla.
mesh.frustumCulled = false;
