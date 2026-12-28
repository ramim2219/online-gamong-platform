BUS DRIVING SIMULATOR — WIDE DRIVER POV / 3D SCENE UPGRADE

Extract this ZIP into the root of your existing project:
D:\web game\gaming-platform

This update preserves the requested image composition:
- Panoramic forward windshield view with more of the road visible.
- Dashboard occupying the lower part of the view.
- Large steering wheel with animated driver hands.
- Side mirrors, rear-view mirror, wipers and visible red front bonnet edge.
- Digital speed readout, analog speedometer and GPS screen.

The playable scene is a real-time Three.js scene, not a flat screenshot:
- Procedural asphalt and grass CanvasTextures.
- Double yellow centre lines, broken lane markings, shoulders and guardrails.
- Gently curving road segments.
- Detailed 3D cars, vans and minibuses with bevelled body geometry, glass,
  lights, bumpers, wheels and hubs.
- Sparse same-direction traffic to overtake and occasional oncoming traffic.
- Trees with trunks/branches/foliage, multi-floor buildings, street lamps,
  road signs and distant terrain.
- PBR-style materials, ACES tone mapping, directional shadows and fog.
- Faster, smoothed left/right steering with progressive acceleration and braking.

CONTROLS
W / Arrow Up       Accelerate
S / Arrow Down     Brake
A / D              Steer left / right
Arrow Left/Right   Steer left / right
Mobile joystick    Steering and throttle/brake axis

INSTALL
1. Download this ZIP.
2. Extract it into the project root and overwrite when prompted.
3. Run:
   npm run typecheck
   npm run lint
   npm run test
   npm run build
4. Run:
   npm run dev
5. Open:
   http://localhost:3000/games/bus-driving-3d

REALISM LIMITATION
The generated cockpit image is included as the game's thumbnail. The playable
scene uses real-time Three.js geometry, procedural textures and lighting.
It is a substantial 3D visual upgrade, but it is not yet photorealistic at the
level of a commercial simulator. That level requires real licensed GLB/GLTF
models for the bus interior and traffic, plus high-resolution PBR texture maps
(albedo, normal, roughness and metalness). A single generated PNG cannot become
an interactive 3D bus model by itself. The current code keeps the same driver
view composition while rendering the road, vehicles and environment in 3D.
