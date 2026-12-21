shader.fragmentShader = shader.fragmentShader.replace(
  'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
   outgoingLight = mix( outgoingLight, uTinte, 0.25 );`
);
