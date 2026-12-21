const loader = new GLTFLoader()
  .setDRACOLoader( dracoLoader )      // KHR_draco_mesh_compression
  .setKTX2Loader( ktx2Loader )        // KHR_texture_basisu
  .setMeshoptDecoder( MeshoptDecoder ); // EXT_meshopt_compression
