BUS DRIVING 3D — REALISTIC DRIVER POV UPDATE

Extract this ZIP into the ROOT of the existing gaming-platform project and overwrite files.

This update includes:
- First-person driver-seat camera inspired by the supplied reference.
- Large forward windshield view, cockpit frame, mirrors and dashboard.
- Steering wheel with attached driver hands/arms and smooth steering response.
- Animated windshield wipers and speedometer needle.
- Road segments that stream toward the driver and gently curve.
- Sparse traffic: slower vehicles ahead in the player's lane to overtake,
  plus occasional oncoming vehicles in the opposite lane.
- Smooth acceleration, coasting, braking and lateral steering.
- Existing Three.js adapter and Game SDK integration are retained.

After extraction run:
npm run typecheck
npm run lint
npm run test
npm run build

Then:
npm run dev

Open:
http://localhost:3000/games/bus-driving-3d

Controls:
W / Arrow Up = accelerate
S / Arrow Down = brake
A,D / Arrow Left,Right = steer
Mobile = virtual joystick

This is a procedural 3D prototype using Three.js geometry. It is not photorealistic;
high-detail bus models, road texture assets, engine audio, mirrors with live render
feeds, traffic AI and mission progression can be added as later upgrades.
