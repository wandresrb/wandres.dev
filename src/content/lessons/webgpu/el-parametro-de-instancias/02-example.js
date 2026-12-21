// Sin indices: cinco argumentos, cuatro con valor por defecto.
pass.draw(vertexCount, instanceCount = 1, firstVertex = 0, firstInstance = 0);

// Con indices: uno mas, y el nuevo es el unico con signo.
pass.drawIndexed(indexCount, instanceCount = 1,
                 firstIndex = 0, baseVertex = 0, firstInstance = 0);
