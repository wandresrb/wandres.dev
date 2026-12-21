gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, albedo);
gl.uniform1i(locAlbedo, 0);

gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, normal);
gl.uniform1i(locNormal, 1);

gl.uniformMatrix4fv(locModel, false, matrizModelo);
gl.drawElements(gl.TRIANGLES, cuenta, gl.UNSIGNED_SHORT, 0);
