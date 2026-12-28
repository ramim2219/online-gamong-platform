BUS DRIVING VISUAL UPDATE
Extract this patch into the project root, overwriting:
games/3d/bus-driving/BusDrivingScene.ts

Changes:
- Wider 84-degree cockpit view to reduce the zoomed-in feeling.
- Camera moved slightly back/up; more road visible through the windshield.
- Larger and more visible steering wheel/hands; animated rotation is stronger.
- Visible front cowl/bonnet lip at bottom of windscreen.
- More detailed procedural roadside trees, multi-floor buildings, windows,
  lamp posts, guardrails and road signs.
- More detailed traffic cars with cabin glass, hood/trunk, bumpers,
  headlights, tail lights, tires and hubs.
- Smoother steering response and camera sway.

Run:
npm run typecheck
npm run lint
npm run test
npm run build

This remains procedural Three.js geometry, not photorealistic imported assets.
