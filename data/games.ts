
import type { Game } from "@/types/game";

export const games: Game[] = [
  {
    id: "game-006", slug: "number-tiles", title: "Number Tiles",
    description: "Drop matching tiles and create endless chain merges.",
    longDescription: "An endless five-column number puzzle. Blocks fly from the bottom launcher, attach at the top of a column, merge in four directions, trigger combo celebrations, and generate new values randomly from 2 up to the highest unlocked tile.",
    type: "2d", engine: "dom", category: "puzzle", difficulty: "easy", status: "published",
    thumbnail: "/games/number-tiles/thumbnail.webp", tags: ["numbers","merge","puzzle"],
    featured: true, popular: false, mobileSupported: true, desktopSupported: true,
    instructions: ["Blocks slide upward from the bottom launcher and attach at the top of your selected column.","Merge equal connected tiles up, down, left and right; diagonal matches do not count.","Use up to 3 lives to discard an unwanted current block.","New blocks are randomly chosen from 2 up to the highest unlocked tile in the current run.","Combo display starts from X2. Exactly 3 chain merges show NICE and more than 3 show UNBELIEVABLE, hiding the combo badge while the celebration is shown.","Keep playing until the stable board is full."],
    controls: [{input:"Tap / Click",action:"Launch Current Block into a column"},{input:"Left / Right",action:"Select column"},{input:"Space / Enter",action:"Launch block"},{input:"Discard",action:"Spend 1 life to skip Current Block"},{input:"Escape",action:"Pause / Resume"}],
    features: ["5 × 6 board","Bottom-to-top block flight animation","Top-attached columns","3 discard lives","Random next blocks from 2 to highest unlocked tile","Four-direction exponential merges","Combo starts from X2","NICE / UNBELIEVABLE celebrations","Unlimited BigInt values","Local best score","Music and sound settings"],
  },
  {
    id: "game-007",
    slug: "color-sort-puzzle",
    title: "Color Sort Puzzle",
    description: "Pour colorful liquids into matching tubes and solve relaxing puzzles.",
    longDescription:
      "Sort mixed liquid colors into separate glass tubes. Tap a tube to pick up its top color group, then pour it into an empty tube or onto a matching color. Complete every tube to unlock the next stage. Levels continue forever with more colors and more challenging arrangements.",
    type: "2d",
    engine: "dom",
    category: "puzzle",
    difficulty: "easy",
    status: "published",
    thumbnail: "/games/color-sort-puzzle/thumbnail.webp",
    tags: ["color sort", "water sort", "liquid puzzle", "relaxing", "logic"],
    featured: true,
    popular: true,
    mobileSupported: true,
    desktopSupported: true,
    instructions: [
      "Tap or click a tube to select its top continuous color group.",
      "Tap another tube to pour the selected group.",
      "A pour is valid only when the destination is empty or its top color matches the selected color.",
      "The destination must have enough free space for the entire selected color group.",
      "Use empty tubes as temporary storage while sorting.",
      "Complete every non-empty tube with one color to finish the level.",
      "Use Undo to reverse a move and Hint to reveal a possible move.",
      "Levels continue without a final stage and gradually introduce more colors.",
    ],
    controls: [
      { input: "Tap / Click", action: "Select a tube or pour into another tube" },
      { input: "Undo button / Z", action: "Undo the previous move" },
      { input: "Hint button / H", action: "Highlight a valid move" },
      { input: "Pause / Escape", action: "Pause or resume the game" },
      { input: "Restart / R", action: "Restart from Level 1" },
    ],
    features: [
      "Unlimited stages with progressive difficulty",
      "Four to eight liquid colors",
      "Glass tube sorting with satisfying pour animations",
      "Undo and hint assistance",
      "Combo-free relaxing puzzle gameplay",
      "Sound effects and ambient bubble music",
      "Persistent local high score",
      "Responsive touch and mouse controls",
    ],
    tips: [
      "Keep at least one empty tube available for temporary storage.",
      "Move matching top colors together whenever possible.",
      "Avoid filling a tube if it blocks access to a different color underneath.",
      "Use Undo when a move reduces your available options.",
      "Plan several moves ahead before filling an empty tube.",
    ],
  },
  {
    id: "game-001",
    slug: "snake",
    title: "Snake Game",
    description:
      "Guide a baby snake through an endless neon jungle.",

    longDescription:
      "Guide a friendly baby snake through the Endless Cyber Jungle. Collect red and golden apples, discover temporary power-ups, dodge jungle hazards and portals, and survive an endless sequence of increasingly challenging stages.",

    type: "2d",
    engine: "canvas",
    category: "arcade",
    difficulty: "easy",
    status: "published",

    thumbnail: "/games/snake/thumbnail.webp",
    tags: ["snake", "arcade", "classic"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Control the direction of the snake.",
      "Collect food to increase your score.",
      "Avoid your own body and hazards. Walls become dangerous from level 5.",
      "Collect Golden Apples and special power-ups for temporary advantages.",
      "Avoid rocks, cyber vines and active energy barriers; use portals carefully.",
      "The game has no time limit or final level. Difficulty increases as you survive.",
      "Try to achieve a new high score.",
    ],

    controls: [
      { input: "Arrow Keys", action: "Move snake" },
      { input: "W A S D", action: "Alternative movement" },
      { input: "Swipe", action: "Mobile movement, including diagonal directions" },
      { input: "Space / Escape", action: "Pause or resume" },
      { input: "R", action: "Restart after confirmation" },
    ],

    features: [
      "Endless progressive survival and five evolving jungle themes",
      "Eight-direction keyboard and swipe movement",
      "Red and Golden Apples plus five special power-ups",
      "Jungle Rocks, Cyber Vines, Energy Barriers and Mystery Portals",
      "Smooth animated snake with connected head, body and tail",
      "Combo scoring, evolution, local high scores and sound effects",
    ],
  },

  {
    id: "game-002",
    slug: "2048",
    title: "2048",
    description:
      "Merge matching number tiles to reach 2048.",

    longDescription:
      "Challenge your logical thinking with a number-merging puzzle. Combine matching tiles, plan your moves carefully and try to create the legendary 2048 tile.",

    type: "2d",
    engine: "dom",
    category: "puzzle",
    difficulty: "easy",
    status: "coming-soon",

    thumbnail: "/games/2048/thumbnail.webp",
    tags: ["numbers", "puzzle", "2048"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Move all tiles in one direction.",
      "Merge two tiles with the same number.",
      "Continue merging to create larger numbers.",
      "Reach the 2048 tile to complete the main goal.",
    ],

    controls: [
      { input: "Arrow Keys", action: "Move tiles" },
      { input: "Swipe", action: "Move tiles on mobile" },
    ],

    features: [
      "Number-based puzzle gameplay",
      "Local best score",
      "Responsive game board",
      "Keyboard and touch controls",
    ],
  },

  {
    id: "game-003",
    slug: "block-puzzle",
    title: "Block Puzzle",
    description:
      "Arrange blocks and clear rows and columns.",

    longDescription:
      "Place different block shapes on a puzzle board. Complete full rows or columns to clear space and earn points. Plan ahead to keep the board from filling up.",

    type: "2d",
    engine: "phaser",
    category: "puzzle",
    difficulty: "medium",
    status: "coming-soon",

    thumbnail: "/games/block-puzzle/thumbnail.webp",
    tags: ["blocks", "puzzle", "casual"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Select an available block.",
      "Place the block on an empty area.",
      "Complete rows or columns to clear blocks.",
      "Keep enough space for upcoming shapes.",
    ],

    controls: [
      { input: "Mouse", action: "Drag and place blocks" },
      { input: "Touch", action: "Drag blocks on mobile" },
    ],

    features: [
      "Strategic puzzle gameplay",
      "Drag-and-drop controls",
      "Local high scores",
      "Relaxing gameplay",
    ],
  },

  {
    id: "game-004",
    slug: "rolling-ball-3d",
    title: "Rolling Ball 3D",
    description:
      "Roll across a 3D platform, collect coins and beat the 90-second timer.",

    longDescription:
      "Control a rolling ball across a three-dimensional platform. Collect all eight coins before the 90-second timer runs out, while keeping the ball inside the platform boundaries. Every coin increases your score, and your best score is saved on this device.",

    type: "3d",
    engine: "threejs",
    category: "casual",
    difficulty: "medium",
    status: "published",

    thumbnail: "/games/rolling-ball-3d/thumbnail.webp",
    tags: ["3d", "ball", "obstacles"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Move the ball using the WASD keys or Arrow Keys.",
      "On mobile, use the virtual joystick to control direction and speed.",
      "Collect all eight coins to finish the game.",
      "Collecting each coin adds 10 points to your score.",
      "Stay inside the platform boundaries and finish before the 90-second timer expires.",
    ],

    controls: [
      { input: "W A S D", action: "Move the ball" },
      { input: "Arrow Keys", action: "Alternative movement" },
      { input: "Virtual Joystick", action: "Mobile direction and speed control" },
      { input: "P / Escape", action: "Pause or resume the game" },
    ],

    features: [
      "Three-dimensional platform gameplay",
      "Eight collectible coins",
      "90-second countdown timer",
      "Local high score",
      "Desktop keyboard and mobile joystick controls",
    ],
  },

{
    id: "game-005",
    slug: "car-racing-3d",
    title: "Car Racing 3D",
    description:
      "Drive your car and avoid traffic obstacles.",

    longDescription:
      "Experience fast-paced browser racing in a three-dimensional environment. Control your vehicle, avoid traffic and obstacles, and try to achieve your best driving score.",

    type: "3d",
    engine: "threejs",
    category: "racing",
    difficulty: "medium",
    status: "coming-soon",

    thumbnail: "/games/car-racing-3d/thumbnail.webp",
    tags: ["3d", "car", "racing"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Control your car on the road.",
      "Avoid traffic and other obstacles.",
      "Stay within the playable road area.",
      "Try to achieve the highest score.",
    ],

    controls: [
      { input: "Left / Right", action: "Steer vehicle" },
      { input: "A / D", action: "Alternative steering" },
      { input: "Touch Controls", action: "Mobile steering" },
    ],

    features: [
      "3D racing environment",
      "Traffic avoidance gameplay",
      "Low-poly graphics",
      "Local best scores",
    ],
  },

  {
    id: "game-008",
    slug: "bus-driving-3d",
    title: "Bus Driving Simulator 3D",
    description: "Drive a city bus through traffic from a wide first-person cockpit view.",
    longDescription:
      "Drive a city bus from a wide first-person cockpit view. Read the road through a panoramic windshield, steer with a responsive wheel, follow lane markings, overtake slower traffic when safe and watch for oncoming vehicles.",
    type: "3d",
    engine: "threejs",
    category: "racing",
    difficulty: "medium",
    status: "published",
    thumbnail: "/games/bus-driving-3d/thumbnail.png",
    tags: ["bus", "driving", "simulator", "3d", "traffic"],
    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,
    instructions: [
      "Press Play Now to start driving from the driver's seat.",
      "Accelerate to move forward and use the brake to slow down.",
      "Steer left and right; move into the opposite lane only when it is clear to overtake.",
      "Avoid collisions to keep your driving run going.",
      "Your score increases as you safely travel forward.",
    ],
    controls: [
      { input: "W / Arrow Up", action: "Accelerate" },
      { input: "S / Arrow Down", action: "Brake" },
      { input: "A / D or Arrow Left / Right", action: "Steer left and right" },
      { input: "Virtual Joystick", action: "Mobile steering and throttle/brake axis" },
      { input: "Escape / P", action: "Pause or resume" },
    ],
    features: [
      "Wide panoramic first-person bus cockpit",
      "Animated steering wheel with driver hands",
      "Live dashboard speed display and GPS screen",
      "Textured 3D asphalt, road markings and roadside guardrails",
      "3D traffic with cars, vans and minibuses in both directions",
      "Roadside trees, buildings, street lamps and signs",
      "Fast, smoothed keyboard and mobile joystick steering",
      "Overtaking, collision detection and score tracking",
    ],
    tips: [
      "Ease into turns instead of holding full steering.",
      "Brake early when traffic is close.",
      "Keep the bus near the centre of the road.",
    ],
  },
];
