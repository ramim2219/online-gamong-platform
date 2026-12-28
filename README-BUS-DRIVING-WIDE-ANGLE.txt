BUS DRIVING SIMULATOR — WIDE ANGLE + FAST SMOOTH CONTROL UPDATE

Extract this ZIP into your existing gaming-platform project root and overwrite files.

Included:
- Wider 96-degree driver POV and camera pulled farther back.
- More forward road visible through windshield while keeping dashboard and wheel visible.
- Steering input response increased, wheel rotation amplified.
- Lateral acceleration and damping increased for quicker but smooth left/right control.
- Camera follows steering more responsively.
- Generated cockpit-view thumbnail installed and catalog thumbnail path updated.

After extraction run:
npm run typecheck
npm run lint
npm run test
npm run build

Then:
npm run dev

Game:
http://localhost:3000/games/bus-driving-3d

Note: The generated image is used as the game's thumbnail/concept art. The actual gameplay remains a real-time Three.js 3D scene, not a flat image. This patch changes camera and controls; it does not create photorealistic imported 3D bus/road models.
