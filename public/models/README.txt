GUJAPPA MOTORS — Optional Blender GLB/GLTF Drop-In Folder
==========================================================

The 3D Virtual Workshop currently renders an interactive procedural
Three.js workshop built around all 18 zones.

To swap in a detailed Blender-exported GLB model later:
  1. Export your scene as a compressed GLB (Draco recommended).
  2. Save it to: public/models/gujappa-workshop.glb
  3. Set useExternalGlb: true in src/data/workshopZones.js
