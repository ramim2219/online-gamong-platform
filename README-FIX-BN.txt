Bus Driving Simulator integration error fix

এই ZIP তোমার বর্তমান gaming-platform project root-এ Extract করো এবং দুইটি file overwrite করো:
- data/games.ts
- tests/game-loader/game-registry.test.ts

এই fix:
- data/games.ts-এর accidental sparse-array/undefined entry ঠিক করে।
- Bus Driving Simulator catalog entry সঠিকভাবে যোগ করে।
- Registry test-এ registered game count 3 থেকে 4 করে।
- Bus game registration test যোগ করে।

তারপর চালাও:
npm run typecheck
npm run lint
npm run test
npm run build

নোট: এই ZIP শুধু error-fix patch; আগের Bus Driving Simulator Integration Patch-ও project-এ থাকা প্রয়োজন।
