const TAM_GRUPO = 64;
pass.dispatchWorkgroups(Math.ceil(numParticulas / TAM_GRUPO));
