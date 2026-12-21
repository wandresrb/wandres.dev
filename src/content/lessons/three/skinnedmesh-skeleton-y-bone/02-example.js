const skeleton = new THREE.Skeleton( bones );          // bones es un Array<Bone>
skeleton.bones;          // Array<Bone>, orden arbitrario pero fijo
skeleton.boneInverses;   // Array<Matrix4>, misma longitud
skeleton.boneMatrices;   // Float32Array de bones.length * 16
skeleton.boneTexture;    // DataTexture o null
